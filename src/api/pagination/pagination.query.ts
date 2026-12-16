import type { PaginationMetadata } from './pagination.types';

export const getPaginationMetadataQuery = (props: {
  currentPage: number;
  matchingRecords: number;
  pageSize: number;
  totalRecords: number;
}) => {
  const { currentPage, matchingRecords, pageSize, totalRecords } = props;

  const totalPages = Math.ceil(matchingRecords / pageSize);

  const metadata: PaginationMetadata = {
    currentPage,
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1,
    matchingRecords,
    pageSize,
    totalPages,
    totalRecords,
  };

  return metadata;
};
