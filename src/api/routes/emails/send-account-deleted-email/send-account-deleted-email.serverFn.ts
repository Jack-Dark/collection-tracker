import { createServerFn } from '@tanstack/react-start';

import { errorHandlingMiddleware } from '#/api/middleware/error-handling-middleware';

import { resend, resendEmailFrom } from '../resend.configs';
import { sendAccountDeletedEmailSchema } from './send-account-deleted-email.schema';
import { getAccountDeletedConfirmationEmailTemplateString } from './send-account-deleted-email.template';

// ? Adds temp bypass until https://github.com/TanStack/router/issues/8731 has been resolved
export const sendAccountDeletedEmailServerFn = createServerFn({
  method: 'POST',
})
  .middleware([errorHandlingMiddleware])
  .validator(sendAccountDeletedEmailSchema)
  .handler(async ({ data }) => {
    const { email } = data;

    const { error } = await resend.emails.send({
      from: resendEmailFrom,
      html: getAccountDeletedConfirmationEmailTemplateString(data),
      subject: 'Account Deleted',
      to: email,
    });

    if (error) {
      throw new Error(error.message);
    }
  });
