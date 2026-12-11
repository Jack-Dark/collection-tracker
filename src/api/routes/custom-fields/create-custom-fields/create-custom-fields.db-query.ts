import { and, eq, or } from 'drizzle-orm';

import type { DbQueryArgsDef } from '#/auth/auth.types';

import { db } from '#/api/db/db';
import { customFieldsTable } from '#/api/db/db-tables-schema';
import { customFieldTypeLabelsMap } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/CollectionsListCustomFieldsCell.constants';

import type { CreateCustomFieldsRequestArgsDef } from './create-custom-fields.types';

export const createCustomFieldsDbQuery = async ({
  context,
  data,
}: DbQueryArgsDef<CreateCustomFieldsRequestArgsDef>) => {
  const { records } = data;
  const userId = context.user.id;

  return db.transaction(async (tx) => {
    const matchingExistingCustomFields = await tx
      .select()
      .from(customFieldsTable)
      .where(
        and(
          eq(customFieldsTable.userId, userId),
          or(
            ...records.map(({ name, type }) => {
              return and(
                eq(customFieldsTable.name, name),
                eq(customFieldsTable.type, type),
              );
            }),
          ),
        ),
      );

    for (const customField of matchingExistingCustomFields) {
      if (customField) {
        const typeLabel = customFieldTypeLabelsMap[customField.type];

        console.warn(
          `Custom field "${customField.name} (${typeLabel})" already exists. Returning existing record.`,
        );
      }
    }

    const formattedRecords = records.map((record) => {
      return { ...record, userId };
    });

    const newRecords = await tx
      .insert(customFieldsTable)
      .values(formattedRecords)
      .onConflictDoNothing()
      .returning();

    return [...matchingExistingCustomFields, ...newRecords];
  });
};
