import { createServerFn } from '@tanstack/react-start';

import { errorHandlingMiddleware } from '#/api/middleware/error-handling-middleware';
import { requireUserContextMiddleware } from '#/api/middleware/require-user-context-middleware';

import { updateCustomFieldsOrderDbQuery } from './update-custom-fields-order.db-query';
import { updateCustomFieldsOrderSchema } from './update-custom-fields-order.schema';

export const updateCustomFieldsOrderServerFn = createServerFn({
  method: 'POST',
})
  .middleware([errorHandlingMiddleware, requireUserContextMiddleware])
  .validator(updateCustomFieldsOrderSchema)
  .handler(updateCustomFieldsOrderDbQuery);
