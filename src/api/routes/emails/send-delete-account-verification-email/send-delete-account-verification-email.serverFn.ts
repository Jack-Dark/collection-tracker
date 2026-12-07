import { createServerFn } from '@tanstack/react-start';

import { errorHandlingMiddleware } from '#/api/middleware/error-handling-middleware';

import { resend, resendEmailFrom } from '../resend.configs';
import { sendDeleteAccountVerificationEmailSchema } from './send-delete-account-verification-email.schema';
import { getDeleteAccountVerificationEmailTemplateString } from './send-delete-account-verification-email.template';

// ? Adds temp bypass until https://github.com/TanStack/router/issues/8731 has been resolved
export const sendDeleteAccountVerificationEmailServerFn = createServerFn({
  method: 'POST',
})
  .middleware([errorHandlingMiddleware])
  .validator(sendDeleteAccountVerificationEmailSchema)
  .handler(async ({ data }) => {
    const { email } = data;

    const { error } = await resend.emails.send({
      from: resendEmailFrom,
      html: getDeleteAccountVerificationEmailTemplateString(data),
      subject: 'Confirm account deletion request',
      to: email,
    });

    if (error) {
      throw new Error(error.message);
    }
  });
