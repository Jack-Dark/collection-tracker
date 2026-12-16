import { useMemo } from 'react';

import { maxLimit } from '#/api/pagination/pagination.schema';
import { SelectField } from '#/components/Fields/SelectField';

import type { TablePaginationPropsDef } from './TablePagination.types';

export const TablePagination = (props: {
  pagination: TablePaginationPropsDef;
}) => {
  const { pagination } = props;

  const limitItems = useMemo(() => {
    const numItems = 4;
    const increment = Math.floor(maxLimit / numItems);

    return new Array(numItems).fill(null).map((_, index) => {
      const value = (index + 1) * increment;

      return {
        label: value,
        value,
      };
    });
  }, []);

  const pageItems = useMemo(() => {
    return new Array(pagination.page?.max || 1).fill(null).map((_, index) => {
      const value = index + 1;

      return {
        label: value,
        value,
      };
    });
  }, [pagination.page?.max]);

  return (
    <div className="flex gap-2 md:gap-4 items-center justify-between">
      <p className="text-sm md:text-base">
        {pagination.matchingRecords} results
      </p>
      <div className="flex gap-2 md:gap-4 items-center">
        {pagination.limit && (
          <SelectField
            aria-label="Items per page"
            className="text-sm md:text-base"
            idProperty="value"
            items={limitItems}
            keyPrefix="limit"
            onValueChange={(item) => {
              if (item?.value) {
                pagination?.limit?.onChange?.(item.value);
              }
            }}
            RenderValue={({ item }) => {
              return <span>Per page: {item.label}</span>;
            }}
            value={{
              label: pagination.limit.value,
              value: pagination.limit.value,
            }}
          />
        )}

        {pagination.page && (
          <SelectField
            aria-label="Page number"
            className="text-sm md:text-base"
            idProperty="value"
            items={pageItems}
            keyPrefix="page"
            onValueChange={(item) => {
              if (item?.value) {
                pagination?.page?.onChange?.(item.value);
              }
            }}
            RenderValue={({ item }) => {
              return <span>Page: {item.label}</span>;
            }}
            value={{
              label: pagination.page.value,
              value: pagination.page.value,
            }}
          />
        )}
      </div>
    </div>
  );
};
