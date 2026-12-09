import type z from 'zod';

import type { QueryResponseDef } from '#/api/db/db-tables-schema.types';

import type { updateCustomFieldsOrderDbQuery } from './update-custom-fields-order.db-query';
import type { updateCustomFieldsOrderSchema } from './update-custom-fields-order.schema';

export type UpdateCustomFieldsOrderRequestArgsDef = z.output<
  typeof updateCustomFieldsOrderSchema
>;

export type UpdateCustomFieldsOrderResponseDef = QueryResponseDef<
  typeof updateCustomFieldsOrderDbQuery
>;
