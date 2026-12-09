import type { ColumnOrderState } from '@tanstack/react-table';

import { useForm } from '@tanstack/react-form';
import { useParams, useSearch } from '@tanstack/react-router';
import { useSelector } from '@tanstack/react-store';
import { useEffect, useMemo, useState } from 'react';

import type { UpdateCustomFieldsOrderRequestArgsDef } from '#/api/routes/custom-fields/update-custom-fields-order/update-custom-fields-order.types';

import { useInvalidateGetCollectionDetailsById } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useInvalidateGetPaginatedCollections } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.react-query';
import { useDeleteUnusedCustomFieldValues } from '#/api/routes/custom-field-values/delete-unused-custom-field-values/delete-unused-custom-field-values.react-query';
import { useUpdateCustomFieldsOrder } from '#/api/routes/custom-fields/update-custom-fields-order/update-custom-fields-order.react-query';
import { Table } from '#/components/Table';

import {
  useCollectionDetailsForm,
  useHandleGetCollectionDetailsById,
} from '../../CollectionDetailsPage';
import { useEditingCollectionItemsRowIds } from '../../hooks/use-editing-collection-items-row-ids';
import { useOnUpdateCollectionItemsQueries } from '../../hooks/use-on-update-collection-items-queries';
import {
  getCollectionItemsTableColumns,
  getCustomFieldTableColumnId,
} from './CollectionDetailsTable.columns';
import { CollectionDetailsAboveTableActions } from './components/CollectionDetailsAboveTableActions';
import { CollectionDetailsFiltersContent } from './components/CollectionItemsFiltersContent';
import {
  collectionItemsFiltersFormOptions,
  getIsFilterValueApplied,
  useCollectionDetailsFiltersProps,
} from './hooks/use-collection-details-filters-props';
import { useCollectionDetailsPaginationProps } from './hooks/use-collection-details-pagination-props';
import { useCollectionDetailsSearchProps } from './hooks/use-collection-details-search-props';
import { useCollectionDetailsSettingsProps } from './hooks/use-collection-details-settings-props';
import { useCollectionDetailsSortProps } from './hooks/use-collection-details-sort-props';

export const CollectionDetailsTable = () => {
  const { id } = useParams({ from: '/_protected/collections/$id' });
  const collectionId = Number(id);
  const search = useSearch({ from: '/_protected/collections/$id' });

  const [invalidateOnUnmount, setInvalidateOnUnmount] =
    useState<boolean>(false);

  const invalidateGetCollectionDetailsById =
    useInvalidateGetCollectionDetailsById();

  const { data } = useHandleGetCollectionDetailsById();

  const { onDeleteUnusedCustomFieldValues } =
    useDeleteUnusedCustomFieldValues();

  const { form } = useCollectionDetailsForm();

  const onCancel = async () => {
    resetEditingRowIds();
    // ? Reset form to immediately clear changes
    form.reset();

    await Promise.all([
      // TODO - REFACTOR: CREATE SEPARATE `shouldInvalidate` state which will trigger the invalidation conditionally
      // ? invalidate to solve edge case of deleting a currently applied custom field value and then cancelling your changes leaving the old custom field value in the table
      invalidateGetCollectionDetailsById(),
      onDeleteUnusedCustomFieldValues({ collectionId }),
    ]);
  };

  const {
    addToEditingRowIds,
    isBulkUpdateEnabled,
    isEditing,
    resetEditingRowIds,
  } = useEditingCollectionItemsRowIds();

  const columns = useMemo(() => {
    const columns = getCollectionItemsTableColumns({
      customFields: data.collection?.customFields || [],
      form,
      isBulkUpdateEnabled,
      onCancel,
      onEditClick: addToEditingRowIds,
    });

    return columns;
  }, [data.collection?.customFields, isBulkUpdateEnabled]);

  const { onUpdateCollectionItemsQueries } =
    useOnUpdateCollectionItemsQueries();

  const filtersForm = useForm({
    ...collectionItemsFiltersFormOptions,
    defaultValues: { filters: search.filters },
    onSubmit: ({ value }) => {
      // ? Only include non-empty filters
      const submissionValues = Object.entries(value.filters).reduce<
        typeof value.filters
      >((acc, [customFieldStringId, filterValue]) => {
        const customFieldId = Number(customFieldStringId);
        const isApplied = getIsFilterValueApplied(filterValue);

        if (isApplied) {
          return { ...acc, [customFieldId]: filterValue };
        } else {
          return acc;
        }
      }, {});

      onUpdateCollectionItemsQueries({
        filters: submissionValues,
      });
    },
  });

  const filtersProps = useCollectionDetailsFiltersProps({
    form: filtersForm,
  });
  const searchProps = useCollectionDetailsSearchProps();
  const paginationProps = useCollectionDetailsPaginationProps({
    pagination: data.pagination,
  });
  const sortProps = useCollectionDetailsSortProps();
  const settingsProps = useCollectionDetailsSettingsProps();

  const formErrors = useSelector(form.atom, ({ errors }) => {
    return errors;
  });

  const rowIndexesWithErrors = useMemo(() => {
    return formErrors.reduce<number[]>((acc, { path }) => {
      const rowIndex = path?.[1];

      if (rowIndex !== undefined) {
        return [...acc, rowIndex as number];
      } else {
        return acc;
      }
    }, []);
  }, [formErrors]);

  const invalidateGetPaginatedCollections =
    useInvalidateGetPaginatedCollections();
  const { onUpdateCustomFieldsOrder } = useUpdateCustomFieldsOrder({
    onSuccess: async () => {
      await invalidateGetPaginatedCollections();
      setInvalidateOnUnmount(true);
    },
  });

  const handleOnColumnOrderChange = async (columnIds: ColumnOrderState) => {
    // ? falsy value which will be filtered out
    const falsyValue = -1;

    const customFieldIds = columnIds
      .map((colId) => {
        const customFieldColumnIdPattern = new RegExp(
          getCustomFieldTableColumnId('(\\d+)'),
        );
        const matchArray = colId.match(customFieldColumnIdPattern);
        const columnIdMatch = matchArray?.[1];

        if (columnIdMatch) {
          return Number(columnIdMatch);
        } else {
          return falsyValue;
        }
      })
      .filter((value) => {
        return value !== falsyValue;
      });

    const formattedRecords: UpdateCustomFieldsOrderRequestArgsDef =
      customFieldIds.map((customFieldId, index) => {
        return {
          collectionId,
          customFieldId,
          order: index,
        };
      });

    await onUpdateCustomFieldsOrder(formattedRecords);
  };

  useEffect(() => {
    // ? clear edit state on unmount
    return () => {
      resetEditingRowIds();
      if (invalidateOnUnmount) {
        invalidateGetCollectionDetailsById({ id: collectionId });
      }
    };
  }, [invalidateOnUnmount]);

  return (
    <form.Field name="collectionItems">
      {(field) => {
        return (
          <Table
            AboveTableComponent={({ table }) => {
              const selectedRowIds = table
                .getSelectedRowModel()
                .rows.map(({ id }) => {
                  return id;
                });

              return (
                <CollectionDetailsAboveTableActions
                  form={form}
                  onCancel={onCancel}
                  resetRowSelection={table.resetRowSelection}
                  selectedRowIds={selectedRowIds}
                />
              );
            }}
            columns={columns}
            data={field.value}
            disableColumnSort={isEditing}
            disableRowSelection={isEditing}
            filters={{
              ...filtersProps,
              FiltersContent: () => {
                return (
                  <CollectionDetailsFiltersContent
                    collectionId={collectionId}
                    form={filtersForm}
                  />
                );
              },
            }}
            getRowProps={({ index }) => {
              const isError = rowIndexesWithErrors.includes(index);

              return isError ? { 'data-status': 'error' } : {};
            }}
            handleOnColumnOrderChange={handleOnColumnOrderChange}
            pagination={paginationProps}
            search={searchProps}
            settings={settingsProps}
            showRowSelection
            sort={sortProps}
          />
        );
      }}
    </form.Field>
  );
};
