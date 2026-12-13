import z from 'zod';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';

import {
  existingRecordIdSchema,
  newOrExistingIdSchema,
} from '#/api/global-schema';

import type { OrderedCustomFieldForCollectionDef } from '../collections/get-paginated-collections/get-paginated-collections.types';

export const customFieldTypeSchema = z.union([
  z.literal('boolean'),
  z.literal('number'),
  z.literal('string'),
]) satisfies z.ZodType<CustomFieldTypeDef>;

export const baseCustomFieldSchema = z.object({
  name: z.string().min(1),
  type: customFieldTypeSchema,
});

export const customFieldWithIdSchema = baseCustomFieldSchema.extend({
  id: existingRecordIdSchema,
});

export const customFieldWithCollectionOrderSchema =
  baseCustomFieldSchema.extend({
    id: existingRecordIdSchema,
    order: z.number().min(0),
  }) satisfies z.ZodType<
    Omit<OrderedCustomFieldForCollectionDef<number>, 'order'>
  >;

export const addOrEditCustomFieldFormSchema = baseCustomFieldSchema.extend({
  id: newOrExistingIdSchema,
});
