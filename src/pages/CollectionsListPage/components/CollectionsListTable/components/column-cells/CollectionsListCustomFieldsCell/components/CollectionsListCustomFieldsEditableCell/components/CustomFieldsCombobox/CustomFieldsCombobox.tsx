import CheckIcon from '@mui/icons-material/Check';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import z from 'zod';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type {
  CustomFieldDataForCollectionDef,
  OrderedCustomFieldForCollectionDef,
} from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';

import { baseCustomFieldSchema } from '#/api/routes/custom-fields/custom-fields.schema';
import { useGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { Button } from '#/components/Button';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { ComboboxField } from '#/components/Fields/ComboboxField';

import type { CustomFieldsComboboxPropsDef } from './CustomFieldsCombobox.types';

import { RenderCustomField } from '../../../RenderCustomField';
import { AddOrEditCustomFieldDialog } from '../AddOrEditCustomFieldDialog';
import { DeleteCustomFieldDialog } from '../DeleteCustomFieldDialog';

export const CustomFieldsCombobox = (props: CustomFieldsComboboxPropsDef) => {
  const { onAddOrEdit, onDelete, onRemove, onSelect, value, ...comboboxProps } =
    props;

  const { data: customFieldsInDb = [], isFetching } = useGetCustomFields({
    placeholderData: [],
    requestArgs: {},
  });

  const [customFieldToAddOrEdit, setCustomFieldToAddOrEdit] = useState<
    OrderedCustomFieldForCollectionDef | undefined
  >();

  const [showAddOrEditCustomFieldsDialog, hideAddOrEditCustomFieldsDialog] =
    useDialog(() => {
      return (
        customFieldToAddOrEdit && (
          <AddOrEditCustomFieldDialog
            onCancel={() => {
              hideAddOrEditCustomFieldsDialog();
            }}
            onHideDialog={hideAddOrEditCustomFieldsDialog}
            onSubmit={async (outputRecord, isNewRecord) => {
              const outputCustomField = {
                ...outputRecord,
                order: value.length,
              };
              const selectedItems = isNewRecord
                ? [...value, outputCustomField]
                : value.map((item, order) => {
                    return item.id === outputRecord.id
                      ? { ...outputRecord, order }
                      : { ...item, order };
                  });

              await onAddOrEdit(
                isNewRecord
                  ? { addedItem: outputCustomField, selectedItems }
                  : { selectedItems, updatedItem: outputCustomField },
              );
            }}
            value={customFieldToAddOrEdit}
          >
            <p className="max-w-100 text-theme-t2 text-sm text-center">
              Note: This will{' '}
              {typeof customFieldToAddOrEdit?.id === 'string'
                ? 'create the'
                : 'update your'}{' '}
              custom field, even if changes to your collection are dismissed.
            </p>
          </AddOrEditCustomFieldDialog>
        )
      );
    }, [customFieldToAddOrEdit]);

  const [customFieldToDelete, setCustomFieldToDelete] = useState<
    OrderedCustomFieldForCollectionDef | undefined
  >();

  const [
    showConfirmDeleteCustomFieldDialog,
    hideConfirmDeleteCustomFieldDialog,
  ] = useDialog(() => {
    return (
      customFieldToDelete && (
        <DeleteCustomFieldDialog
          onHideDialog={hideConfirmDeleteCustomFieldDialog}
          onSubmit={async () => {
            const selectedItems = value.filter((item) => {
              return item.id !== customFieldToDelete.id;
            });

            await onDelete({
              deletedItem: customFieldToDelete,
              selectedItems,
            });
          }}
          value={customFieldToDelete}
        />
      )
    );
  }, [customFieldToDelete]);

  return (
    <ComboboxField
      allowCreatable
      ariaLabel="Custom Field"
      caseSensitiveCreation
      createNewItem={(trimmedQuery) => {
        return {
          id: uuidv4() as unknown as number,
          name: trimmedQuery,
          order: value.length,
          type: null as unknown as CustomFieldTypeDef,
        } satisfies CustomFieldDataForCollectionDef;
      }}
      enableChipSort
      idProperty="id"
      isItemEqualToValue={(item, value) => {
        return item?.id === value?.id;
      }}
      items={customFieldsInDb}
      labelProperty="name"
      multiple
      onChipSort={(items) => {
        const itemsWithOrder = items.map((item, index) => {
          return { ...item, order: index };
        });
        onSelect(itemsWithOrder);
      }}
      onRemoveChip={(_chip, removedIndex) => {
        const selectedItems = [...value];
        selectedItems.splice(removedIndex, 1);

        onRemove({ removedIndex, selectedItems });
      }}
      onValueChange={(selectedCustomFields) => {
        const { success: isExistingRecord } = z
          .array(baseCustomFieldSchema)
          .safeParse(selectedCustomFields);

        if (isExistingRecord) {
          onSelect(
            selectedCustomFields.map((customField, index) => {
              return {
                ...customField,
                order: index,
              };
            }),
          );
        } else {
          const lastIndex = selectedCustomFields.length - 1;
          setCustomFieldToAddOrEdit(selectedCustomFields[lastIndex]);
          showAddOrEditCustomFieldsDialog();
        }
      }}
      placeholder="Input custom fields..."
      processing={isFetching}
      RenderChip={({ item }) => {
        return (
          <div className="flex gap-3">
            <RenderCustomField item={item}>
              <Button
                aria-label="Edit"
                className="text-theme-t2 hover:text-theme-link-hover cursor-pointer ml-auto p-0.5"
                icon={<EditIcon fontSize="inherit" />}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();

                  setCustomFieldToAddOrEdit(item);
                  showAddOrEditCustomFieldsDialog();
                }}
                size="custom"
                variant="ghost"
              />
            </RenderCustomField>
          </div>
        );
      }}
      RenderItem={({ item, multiple, SelectedIndicator, setDisplayItems }) => {
        return (
          <div className="flex gap-2 items-center w-full">
            <RenderCustomField item={item} />
            {multiple && (
              <SelectedIndicator>
                <CheckIcon fontSize="inherit" />
              </SelectedIndicator>
            )}

            <Button
              aria-label="Delete"
              className="text-theme-t2 hover:text-theme-t-alert-hover cursor-pointer ml-auto px-2 py-1"
              icon={<DeleteIcon fontSize="inherit" />}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                const isNewlyCreatedItem = typeof item.id === 'string';
                if (isNewlyCreatedItem) {
                  const filteredCustomFields = value.filter((customField) => {
                    return customField.id !== item.id;
                  });

                  onSelect(filteredCustomFields);

                  setDisplayItems((prev) => {
                    return prev.filter(({ id }) => {
                      return id !== item.id;
                    });
                  });
                } else {
                  setCustomFieldToDelete(item);
                  showConfirmDeleteCustomFieldDialog();
                }
              }}
              size="custom"
              variant="ghost"
            />
          </div>
        );
      }}
      value={value}
      verifyShowNewItem={({ itemMatchingQuery, newItem }) => {
        return newItem.type !== itemMatchingQuery?.type;
      }}
      {...comboboxProps}
    />
  );
};
