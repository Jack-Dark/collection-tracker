import z from 'zod';

export const updateCustomFieldsOrderSchema = z.array(
  z.object({
    customFieldId: z.number().min(1),
    collectionId: z.number().min(1),
    order: z.number().min(0),
  }),
);
