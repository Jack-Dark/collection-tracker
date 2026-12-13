import type z from 'zod';

import type { QueryResponseDef } from '#/api/db/db-tables-schema.types';

import type { updateCollectionsToCustomFieldsLinksDbQuery } from './update-collections-to-custom-fields-links.db-query';
import type {
  updateCollectionsToCustomFieldsLinksArgsSchema,
  collectionToCustomFieldLinkRecord,
} from './update-collections-to-custom-fields-links.schema';

export type CollectionToCustomFieldLinkRecordDef = z.output<
  typeof collectionToCustomFieldLinkRecord
>;

export type UpdateCollectionsToCustomFieldsLinksArgsDef = z.output<
  typeof updateCollectionsToCustomFieldsLinksArgsSchema
>;

export type UpdateCollectionsToCustomFieldsLinksResponseDef = QueryResponseDef<
  typeof updateCollectionsToCustomFieldsLinksDbQuery
>;
