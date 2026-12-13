import z from 'zod';

export const newRecordIdSchema = z.string().min(1);

export const existingRecordIdSchema = z.number().min(1);

export const newOrExistingIdSchema = z.union([
  newRecordIdSchema,
  existingRecordIdSchema,
]);
