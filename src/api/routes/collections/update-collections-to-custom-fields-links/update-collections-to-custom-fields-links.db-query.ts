import type { AnyRelations } from 'drizzle-orm';
import type { NeonQueryResultHKT } from 'drizzle-orm/neon-serverless';
import type { PgAsyncTransaction } from 'drizzle-orm/pg-core';

import { and, eq, inArray, or } from 'drizzle-orm';
import z from 'zod';

import type { DbQueryArgsDef } from '#/auth/auth.types';

import { db } from '#/api/db/db';
import { collectionsToCustomFieldsTable } from '#/api/db/db-tables-schema';

import type {
  CollectionToCustomFieldLinkRecordDef,
  UpdateCollectionsToCustomFieldsLinksArgsDef,
} from './update-collections-to-custom-fields-links.types';

import {
  buildConflictUpdateSetColumns,
  getDifferenceBetweenArrays,
} from '../../../helpers';

export const updateCollectionsToCustomFieldsLinksDbQuery = async ({
  context,
  data,
}: DbQueryArgsDef<UpdateCollectionsToCustomFieldsLinksArgsDef>) => {
  const { records } = data;

  const userId = context.user.id;

  if (records.length === 0) {
    return;
  }

  await db.transaction(async (tx) => {
    await handleUpdateCollectionsToCustomFieldsLinks({
      records,
      tx,
      userId,
    });
  });
};

export const handleUpdateCollectionsToCustomFieldsLinks = async <
  TRelations extends AnyRelations,
>(props: {
  records: CollectionToCustomFieldLinkRecordDef[];
  tx: PgAsyncTransaction<NeonQueryResultHKT, TRelations>;
  userId: string;
}) => {
  const { records, tx, userId } = props;

  const collectionIds = records.map(({ collectionId }) => {
    return collectionId;
  });

  const existingJoinRecordsForCollections = await tx
    .selectDistinctOn(
      [
        collectionsToCustomFieldsTable.collectionId,
        collectionsToCustomFieldsTable.customFieldId,
      ],
      {
        collectionId: collectionsToCustomFieldsTable.collectionId,
        customFieldId: collectionsToCustomFieldsTable.customFieldId,
      },
    )
    .from(collectionsToCustomFieldsTable)
    .where(
      and(
        inArray(collectionsToCustomFieldsTable.collectionId, collectionIds),
        eq(collectionsToCustomFieldsTable.userId, userId),
      ),
    );

  const recordsWithUserId = records.map((record) => {
    return { ...record, userId };
  });

  // ? Upsert collection to custom field records
  if (recordsWithUserId.length) {
    await tx
      .insert(collectionsToCustomFieldsTable)
      .values(recordsWithUserId)
      .onConflictDoUpdate({
        set: buildConflictUpdateSetColumns(collectionsToCustomFieldsTable, {
          order: true,
        }),
        target: [
          collectionsToCustomFieldsTable.collectionId,
          collectionsToCustomFieldsTable.customFieldId,
        ],
      });
  }

  const formattedLatestJoinRecordsForCollectionItems = recordsWithUserId.map(
    ({ collectionId, customFieldId }) => {
      return {
        collectionId,
        customFieldId,
      };
    },
  );

  const recordsToDelete = getDifferenceBetweenArrays(
    existingJoinRecordsForCollections,
    formattedLatestJoinRecordsForCollectionItems,
    z.object({
      collectionId: z.number().min(1),
      customFieldId: z.number().min(1),
    }),
  );

  if (recordsToDelete.length) {
    await tx.delete(collectionsToCustomFieldsTable).where(
      or(
        ...recordsToDelete.map(({ collectionId, customFieldId }) => {
          return and(
            eq(collectionsToCustomFieldsTable.collectionId, collectionId),
            eq(collectionsToCustomFieldsTable.customFieldId, customFieldId),
            eq(collectionsToCustomFieldsTable.userId, userId),
          );
        }),
      ),
    );
  }
};
