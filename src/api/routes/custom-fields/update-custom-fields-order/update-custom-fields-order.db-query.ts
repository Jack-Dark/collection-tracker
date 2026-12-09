import { eq } from 'drizzle-orm';

import type { InsertLinkCollectionsToCustomFieldsRecordDef } from '#/api/db/db-tables-schema.types';
import type { DbQueryArgsDef } from '#/auth/auth.types';

import { db } from '#/api/db/db';
import { collectionsToCustomFieldsTable } from '#/api/db/db-tables-schema';
import { buildConflictUpdateSetColumns } from '#/api/helpers';

import type { UpdateCustomFieldsOrderRequestArgsDef } from './update-custom-fields-order.types';

export const updateCustomFieldsOrderDbQuery = async ({
  context,
  data,
}: DbQueryArgsDef<UpdateCustomFieldsOrderRequestArgsDef>) => {
  const userId = context.user.id;

  const formattedRecords: InsertLinkCollectionsToCustomFieldsRecordDef[] =
    data.map((item) => {
      return { ...item, userId };
    });

  await db
    .insert(collectionsToCustomFieldsTable)
    .values(formattedRecords)
    .onConflictDoUpdate({
      target: [
        collectionsToCustomFieldsTable.collectionId,
        collectionsToCustomFieldsTable.customFieldId,
      ],
      targetWhere: eq(collectionsToCustomFieldsTable.userId, userId),
      set: buildConflictUpdateSetColumns(collectionsToCustomFieldsTable, {
        order: true,
      }),
    });
};
