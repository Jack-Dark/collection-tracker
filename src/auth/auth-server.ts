import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, lastLoginMethod } from 'better-auth/plugins';
import { tanstackStartCookies } from 'better-auth/tanstack-start';

import { db } from '#/api/db/db';
import { resend, resendEmailFrom } from '#/api/routes/emails/resend.configs';
import { sendAccountDeletedEmailSchema } from '#/api/routes/emails/send-account-deleted-email/send-account-deleted-email.schema';
import { getAccountDeletedConfirmationEmailTemplateString } from '#/api/routes/emails/send-account-deleted-email/send-account-deleted-email.template';
import { sendDeleteAccountVerificationEmailSchema } from '#/api/routes/emails/send-delete-account-verification-email/send-delete-account-verification-email.schema';
import { getDeleteAccountVerificationEmailTemplateString } from '#/api/routes/emails/send-delete-account-verification-email/send-delete-account-verification-email.template';
import { sendResetPasswordEmailSchema } from '#/api/routes/emails/send-reset-password-email/send-reset-password-email.schema';
import { getSendPasswordEmailTemplateString } from '#/api/routes/emails/send-reset-password-email/send-reset-password-email.template';
import { sendVerificationEmailSchema } from '#/api/routes/emails/send-verification-email/send-verification-email.schema';
import { getVerificationEmailTemplateString } from '#/api/routes/emails/send-verification-email/send-verification-email.template';
import { getUserImagesDbQuery } from '#/api/routes/users/delete-user/delete-user.db-query';
import { createNewUserExampleRecordsDbQuery } from '#/api/routes/users/sign-up/sign-up.db-query';
import { configs } from '#/configs';
import { deleteCloudinaryAssetsByPublicIds } from '#/lib/cloudinary';

import * as schema from '../api/db/db-tables-schema';

export const resetPasswordTokenExpiresInMinutes = 20;
const resetPasswordTokenExpiresInSeconds =
  resetPasswordTokenExpiresInMinutes * 60;

export const auth = betterAuth({
  advanced: {
    ipAddress: {
      ipAddressHeaders: [
        'x-nf-client-connection-ip',
        'x-client-ip',
        'x-forwarded-for',
      ],
    },
  },
  baseURL: configs.siteUrl,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      account: schema.accountsTable,
      session: schema.sessionsTable,
      user: schema.usersTable,
      verification: schema.verificationsTable,
    },
  }),
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await createNewUserExampleRecordsDbQuery({
            context: {
              user,
            },
            data: undefined,
          });
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    resetPasswordTokenExpiresIn: resetPasswordTokenExpiresInSeconds,
    sendResetPassword: async ({ url, user }) => {
      const data = sendResetPasswordEmailSchema.parse({
        email: user.email,
        name: user.name,
        url,
      });

      const { error } = await resend.emails.send({
        from: resendEmailFrom,
        html: getSendPasswordEmailTemplateString(data),
        subject: 'Reset your password',
        to: data.email,
      });

      if (error) {
        throw new Error(error.message);
      }
    },
  },
  emailVerification: {
    autoSignInAfterVerification: true,
    sendOnSignIn: true,
    sendOnSignUp: true,
    sendVerificationEmail: async ({ url, user }) => {
      const data = sendVerificationEmailSchema.parse({
        email: user.email,
        name: user.name,
        url,
      });

      const { error } = await resend.emails.send({
        from: resendEmailFrom,
        html: getVerificationEmailTemplateString(data),
        subject: 'Verify your email address',
        to: data.email,
      });

      if (error) {
        throw new Error(error.message);
      }
    },
  },
  plugins: [
    lastLoginMethod(),
    admin(),
    // ! make sure this is the last plugin in the array
    tanstackStartCookies(),
  ],
  socialProviders: {
    google: {
      clientId: configs.googleWebClientId,
      clientSecret: configs.googleClientSecret,
    },
  },
  user: {
    changeEmail: {
      enabled: true,
      updateEmailWithoutVerification: true,
    },
    deleteUser: {
      afterDelete: async (user) => {
        const handleSendAccountDeletedEmail = async () => {
          const data = sendAccountDeletedEmailSchema.parse({
            email: user.email,
            name: user.name,
          });

          const { error } = await resend.emails.send({
            from: resendEmailFrom,
            html: getAccountDeletedConfirmationEmailTemplateString(data),
            subject: 'Account Deleted',
            to: data.email,
          });

          if (error) {
            throw new Error(error.message);
          }
        };

        await Promise.all([
          await db.transaction(async (tx) => {
            const publicIdsToDelete = await getUserImagesDbQuery({
              context: {
                user,
              },
              data: {},
              tx,
            });

            await deleteCloudinaryAssetsByPublicIds(...publicIdsToDelete);
          }),
          handleSendAccountDeletedEmail(),
        ]);
      },
      enabled: true,
      sendDeleteAccountVerification: async ({ url, user }) => {
        const data = sendDeleteAccountVerificationEmailSchema.parse({
          email: user.email,
          name: user.name,
          url,
        });

        const { error } = await resend.emails.send({
          from: resendEmailFrom,
          html: getDeleteAccountVerificationEmailTemplateString(data),
          subject: 'Confirm account deletion request',
          to: data.email,
        });

        if (error) {
          throw new Error(error.message);
        }
      },
    },
  },
});
