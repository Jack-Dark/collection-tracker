import type z from 'zod';

import type { getRequiredPaginationQueriesSchema } from './pagination.schema';

export type PaginationMetadata = {
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  matchingRecords: number;
  pageSize: number;
  totalPages: number;
  totalRecords: number;
};

export type PaginatedResponseData<TKey extends string, TData> = Record<
  TKey,
  TData[]
> & {
  pagination: PaginationMetadata;
};

export type PaginationQueriesSchemaDef = z.output<
  ReturnType<typeof getRequiredPaginationQueriesSchema>
>;
