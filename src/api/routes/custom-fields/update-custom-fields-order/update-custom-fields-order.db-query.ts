import { eq } from 'drizzle-orm';

import type { InsertLinkCollectionsToCustomFieldsRecordDef } from '#/api/db/db-tables-schema.types';
import type { DbQueryArgsDef } from '#/auth/auth.types';

import { db } from '#/api/db/db';
import { collectionsToCustomFieldsTable } from '#/api/db/db-tables-schema';
import { buildConflictUpdateSetColumns } from '#/api/helpers';

import type { OrderedCustomFieldForCollectionDef } from '../../collections/get-paginated-collections/get-paginated-collections.types';
import type { UpdateCustomFieldsOrderRequestArgsDef } from './update-custom-fields-order.types';

import { sortCustomFieldsByOrder } from '../helpers/sort-custom-fields-by-order';

export const updateCustomFieldsOrderDbQuery = async ({
  context,
  data,
}: DbQueryArgsDef<UpdateCustomFieldsOrderRequestArgsDef>) => {
  const userId = context.user.id;

  const formattedRecords: InsertLinkCollectionsToCustomFieldsRecordDef[] =
    data.map((item) => {
      return { ...item, userId };
    });

  return await db.transaction(async (tx) => {
    const updatedLinkRecords = await tx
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
      })
      .returning({
        order: collectionsToCustomFieldsTable.order,
        customFieldId: collectionsToCustomFieldsTable.customFieldId,
      });

    const orderByCustomFieldIdMap = new Map<number, number>();

    updatedLinkRecords.forEach(({ customFieldId, order }) => {
      orderByCustomFieldIdMap.set(customFieldId, order);
    });

    const customFieldIds = [...orderByCustomFieldIdMap.keys()];

    const customFields = await tx.query.customFields.findMany({
      columns: {
        id: true,
        name: true,
        type: true,
      },
      where: {
        id: {
          in: customFieldIds,
        },
      },
    });

    const formattedCustomFields: OrderedCustomFieldForCollectionDef[] =
      customFields.map((customField) => {
        const order = orderByCustomFieldIdMap.get(customField.id);

        return { ...customField, order: order as number };
      });

    const sortedCustomFields = sortCustomFieldsByOrder(formattedCustomFields);

    return { customFields: sortedCustomFields };
  });
};
