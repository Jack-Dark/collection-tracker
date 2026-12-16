import { createColumnHelper } from '@tanstack/react-table';
import { useMemo } from 'react';

import type { TableFeaturesDef } from '#/components/Table';

import type { CreateOrUpdateCollectionItemFormRowDataDef } from '../../CollectionDetailsPage.types';
import type { GetCollectionItemsTableColumnsPropsDef } from './CollectionDetailsTable.types';

import { useEditingCollectionItemsRowIds } from '../../hooks/use-editing-collection-items-row-ids';
import { AddOrEditCustomFieldColumnHeader } from './components/AddOrEditCustomFieldColumnHeader';
import { BulkUpdateColumnHeader } from './components/BulkUpdateColumnHeader';
import { CollectionDetailsActionsCell } from './components/column-cells/CollectionDetailsActionsCell';
import { CollectionDetailsCreatedAtCell } from './components/column-cells/CollectionDetailsCreatedAtCell';
import { CollectionDetailsCustomFieldCell } from './components/column-cells/CollectionDetailsCustomFieldCell';
import { CollectionDetailsEditionCell } from './components/column-cells/CollectionDetailsEditionCell';
import { CollectionDetailsImagesCell } from './components/column-cells/CollectionDetailsImagesCell';
import { CollectionDetailsNameCell } from './components/column-cells/CollectionDetailsNameCell';
import { CollectionDetailsNotesCell } from './components/column-cells/CollectionDetailsNotesCell';

const columnHelper = createColumnHelper<
  TableFeaturesDef,
  CreateOrUpdateCollectionItemFormRowDataDef
>();

export const getCustomFieldTableColumnId = <TId extends string | number>(
  id: TId,
) => {
  return `custom-field-id-${id}` as const;
};

export const useGetCollectionItemsTableColumns = (
  props: GetCollectionItemsTableColumnsPropsDef,
) => {
  const { customFields, form, onCancel, onEditClick } = props;

  const { isBulkUpdateEnabled } = useEditingCollectionItemsRowIds();

  const columns = useMemo(() => {
    return columnHelper.columns([
      columnHelper.accessor('name', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsNameCell
              form={form}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: 'Name',
        id: 'name',
        size: 250,
      }),
      columnHelper.accessor('images', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsImagesCell
              form={form}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: 'Images',
        id: 'images',
        size: 250,
      }),
      ...customFields.map((customField) => {
        const minSize =
          customField.type === 'boolean'
            ? 100
            : customField.type === 'number'
              ? 100
              : 250;

        const numCharacters = customField.name.length;
        const pxPerCharacter = 9;
        const pxPerGap = 8;
        const pxPerIcon = 26 + pxPerGap;
        const suggestedSize =
          // ? heading text
          numCharacters * pxPerCharacter +
          // ? bulk update icon
          (isBulkUpdateEnabled ? pxPerIcon : 0) +
          // ? drag and drop icon
          pxPerIcon;

        return columnHelper.accessor('customFieldValues', {
          cell: ({ row }) => {
            return (
              <CollectionDetailsCustomFieldCell
                customField={customField}
                form={form}
                rowId={row.id}
                rowIndex={row.index}
              />
            );
          },
          header: () => {
            return (
              <BulkUpdateColumnHeader customField={customField} form={form} />
            );
          },
          id: getCustomFieldTableColumnId(customField.id),
          meta: {
            isReorderable: true,
          },
          minSize: suggestedSize > minSize ? suggestedSize : minSize,
        });
      }),
      columnHelper.display({
        header: () => {
          return (
            <AddOrEditCustomFieldColumnHeader customFields={customFields} />
          );
        },
        id: 'add-or-edit-custom-fields',
        size: 34,
      }),
      columnHelper.accessor('editionDetails', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsEditionCell
              form={form}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: 'Edition',
        id: 'editionDetails',
        size: 200,
      }),
      columnHelper.accessor('notes', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsNotesCell
              form={form}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: 'Notes',
        id: 'notes',
        size: 250,
      }),
      columnHelper.accessor('createdAt', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsCreatedAtCell
              form={form}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: 'Added',
        id: 'createdAt',
      }),
      columnHelper.accessor('id', {
        cell: ({ row }) => {
          return (
            <CollectionDetailsActionsCell
              form={form}
              onCancel={onCancel}
              onEditClick={onEditClick}
              rowId={row.id}
              rowIndex={row.index}
            />
          );
        },
        header: '',
        id: 'actions',
        maxSize: 40,
      }),
    ]);
  }, [customFields, isBulkUpdateEnabled]);

  return columns;
};
