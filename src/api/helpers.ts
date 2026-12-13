import type { SQL } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import type { ZodType } from 'zod';

import { getColumns, sql } from 'drizzle-orm';

export const buildConflictUpdateSetColumns = <
  TTable extends PgTable,
  TColumns extends keyof TTable['_']['columns'],
>(
  table: TTable,
  columnsToUpdate: Record<TColumns, true>,
) => {
  const allColumns = getColumns(table);

  const columnKeys = Object.keys(columnsToUpdate) as TColumns[];

  return columnKeys.reduce<Partial<Record<TColumns, SQL>>>((acc, columnKey) => {
    const colName = allColumns[columnKey].name;
    acc[columnKey] = sql.raw(`excluded.${colName}`);

    return acc;
  }, {});
};

/** Returns all items in `startingArray` which are not in `endingArray`. `schema` trims complex arrays to only the values to compare against. */
export const getDifferenceBetweenArrays = <
  TData extends any,
  TSchema extends ZodType<TData>,
>(
  startingArray: TData[],
  endingArray: TData[],
  schema: TSchema,
) => {
  const endingArrayMap = new Map<string, boolean>();

  endingArray.forEach((item) => {
    const { data } = schema.safeParse(item);
    const key = JSON.stringify(data);

    endingArrayMap.set(key, true);
  });

  return startingArray.filter((item) => {
    const { data } = schema.safeParse(item);
    const key = JSON.stringify(data);

    return !endingArrayMap.has(key);
  });
};
