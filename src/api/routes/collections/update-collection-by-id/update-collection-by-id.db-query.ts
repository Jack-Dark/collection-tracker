import type { InsertLinkCollectionsToCustomFieldsRecordDef } from '#/api/db/db-tables-schema.types';
import type { DbQueryArgsDef } from '#/auth/auth.types';

import { db } from '#/api/db/db';
import { collectionsTable } from '#/api/db/db-tables-schema';

import type { InsertCollectionRecordDef } from '../base-collection.schema';
import type { OnUpdateCollectionsArgsDef } from './update-collection-by-id.types';

import { buildConflictUpdateSetColumns } from '../../../helpers';
import { handleUpdateCollectionsToCustomFieldsLinks } from '../update-collections-to-custom-fields-links/update-collections-to-custom-fields-links.db-query';

export const updateCollectionByIdDbQuery = async ({
  context,
  data,
}: DbQueryArgsDef<OnUpdateCollectionsArgsDef>) => {
  const { records: recordsToUpdate } = data;

  const userId = context.user.id;

  if (recordsToUpdate.length === 0) {
    return [];
  }

  const { collections, collectionsToCustomFieldsRecords } =
    recordsToUpdate.reduce<{
      collections: (Omit<
        OnUpdateCollectionsArgsDef['records'][number],
        'customFields'
      > & { userId: string })[];
      collectionsToCustomFieldsRecords: InsertLinkCollectionsToCustomFieldsRecordDef[];
    }>(
      (acc, { customFields, ...collection }) => {
        const collectionsToCustomFieldsRecords = Object.values(
          customFields,
        ).reduce<InsertLinkCollectionsToCustomFieldsRecordDef[]>(
          (acc, { id: customFieldId, order }) => {
            if (customFieldId) {
              return [
                ...acc,
                {
                  collectionId: collection.id,
                  customFieldId,
                  order,
                  userId,
                } satisfies InsertLinkCollectionsToCustomFieldsRecordDef,
              ];
            } else {
              return acc;
            }
          },
          [],
        );

        return {
          collections: [
            ...acc.collections,
            { ...collection, userId },
          ] satisfies InsertCollectionRecordDef[],
          collectionsToCustomFieldsRecords: [
            ...acc.collectionsToCustomFieldsRecords,
            ...collectionsToCustomFieldsRecords,
          ] satisfies InsertLinkCollectionsToCustomFieldsRecordDef[],
        };
      },
      {
        collections: [],
        collectionsToCustomFieldsRecords: [],
      },
    );

  await db.transaction(async (tx) => {
    // ? Upsert collection item records
    await tx
      .insert(collectionsTable)
      .values(collections)
      .onConflictDoUpdate({
        target: collectionsTable.id,
        set: buildConflictUpdateSetColumns(collectionsTable, {
          name: true,
          notes: true,
        }),
      });

    await handleUpdateCollectionsToCustomFieldsLinks({
      records: collectionsToCustomFieldsRecords,
      userId,
      tx,
    });
  });
};
