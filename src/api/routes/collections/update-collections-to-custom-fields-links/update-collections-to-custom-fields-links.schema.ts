import z from 'zod';

export const collectionToCustomFieldLinkRecord = z.object({
  collectionId: z.number(),
  customFieldId: z.number(),
  order: z.number(),
});

export const updateCollectionsToCustomFieldsLinksArgsSchema = z.object({
  records: z.array(collectionToCustomFieldLinkRecord),
});
