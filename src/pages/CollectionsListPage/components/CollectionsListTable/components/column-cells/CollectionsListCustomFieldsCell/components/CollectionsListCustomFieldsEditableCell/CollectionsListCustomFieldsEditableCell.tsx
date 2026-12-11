import CheckIcon from '@mui/icons-material/Check';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import z from 'zod';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type { CustomFieldDataForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CustomFieldWithIdSchemaDef } from '#/api/routes/custom-fields/custom-fields.types';
import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import { baseCustomFieldSchema } from '#/api/routes/custom-fields/custom-fields.schema';
import { useGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { Button } from '#/components/Button';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { ComboboxField } from '#/components/Fields/ComboboxField';
import { useEditingCollectionsRowIds } from '#/pages/CollectionsListPage/hooks/use-editing-collections-row-ids';

import { RenderCustomField } from '../RenderCustomField';
import { AddOrEditCustomFieldDialog } from './components/AddOrEditCustomFieldDialog';
import { DeleteCustomFieldDialog } from './components/DeleteCustomFieldDialog';

export const CollectionsListCustomFieldsEditableCell = (props: {
  form: CreateOrUpdateCollectionFormTypeDef;
  rowId: string;
  rowIndex: number;
}) => {
  const { form, rowId, rowIndex } = props;

  const { getIsEditingRowId } = useEditingCollectionsRowIds();

  const isEditingRow = getIsEditingRowId(rowId);

  const { data: customFieldsInDb } = useGetCustomFields({
    enabled: isEditingRow,
    placeholderData: [],
    requestArgs: {},
  });

  const [customFieldToAddOrEdit, setCustomFieldToAddOrEdit] = useState<
    CustomFieldWithIdSchemaDef | undefined
  >();

  const [showAddOrEditCustomFieldsDialog, hideAddOrEditCustomFieldsDialog] =
    useDialog(() => {
      return (
        <form.Field name="records">
          {(field) => {
            return (
              customFieldToAddOrEdit && (
                <AddOrEditCustomFieldDialog
                  onCancel={() => {
                    if (typeof customFieldToAddOrEdit?.id === 'string') {
                      const cleanedRecords = field.value.map((record) => {
                        const filteredCustomFields = record.customFields.filter(
                          (customField) => {
                            return customField.id !== customFieldToAddOrEdit.id;
                          },
                        );

                        return {
                          ...record,
                          customFields: filteredCustomFields,
                        };
                      });

                      field.handleChange(cleanedRecords);
                    }
                  }}
                  onHideDialog={hideAddOrEditCustomFieldsDialog}
                  onSubmit={(updatedCustomField) => {
                    const cleanedRecords = field.value.map((record) => {
                      const updatedCustomFields = record.customFields
                        .map((customField) => {
                          const isSameRecord =
                            customField.id === customFieldToAddOrEdit.id;

                          return isSameRecord
                            ? updatedCustomField
                            : customField;
                        })
                        .map((item, index) => {
                          return { ...item, order: index };
                        });

                      return { ...record, customFields: updatedCustomFields };
                    });

                    field.handleChange(cleanedRecords);
                  }}
                  value={customFieldToAddOrEdit}
                >
                  <p className="max-w-100 text-theme-t2 text-sm text-center">
                    Note: This will{' '}
                    {typeof customFieldToAddOrEdit?.id === 'string'
                      ? 'create the'
                      : 'update your'}{' '}
                    custom field, even if changes to your collection are
                    dismissed.
                  </p>
                </AddOrEditCustomFieldDialog>
              )
            );
          }}
        </form.Field>
      );
    }, [customFieldToAddOrEdit]);

  const [customFieldToDelete, setCustomFieldToDelete] = useState<
    CustomFieldWithIdSchemaDef | undefined
  >();

  const [
    showConfirmDeleteCustomFieldDialog,
    hideConfirmDeleteCustomFieldDialog,
  ] = useDialog(() => {
    return (
      customFieldToDelete && (
        <form.Field name="records">
          {(field) => {
            return (
              <DeleteCustomFieldDialog
                onHideDialog={hideConfirmDeleteCustomFieldDialog}
                onSubmit={async () => {
                  const cleanedRecords = field.value.map((record) => {
                    const filteredCustomFields = record.customFields.filter(
                      (customField) => {
                        return customField.id !== customFieldToDelete.id;
                      },
                    );

                    return { ...record, customFields: filteredCustomFields };
                  });

                  field.handleChange(cleanedRecords);
                }}
                value={customFieldToDelete}
              />
            );
          }}
        </form.Field>
      )
    );
  }, [customFieldToDelete]);

  return (
    <form.ArrayField name={`records[${rowIndex}].customFields`}>
      {(field) => {
        const comboboxValue = field.value.map((customField) => {
          return {
            ...customField,
            id: customField.id,
          };
        });

        return (
          <div className="w-full max-w-80">
            <ComboboxField
              allowCreatable
              ariaLabel="Custom Field"
              caseSensitiveCreation
              createNewItem={(trimmedQuery) => {
                const nextIndex = field.value.length;
                const newRecord = {
                  id: uuidv4() as unknown as number,
                  name: trimmedQuery,
                  order: nextIndex,
                  type: null as unknown as CustomFieldTypeDef,
                } satisfies CustomFieldDataForCollectionDef;

                return newRecord;
              }}
              enableChipSort
              error={field.errors}
              idProperty="id"
              isItemEqualToValue={(item, value) => {
                return item?.id === value?.id;
              }}
              items={customFieldsInDb}
              labelProperty="name"
              multiple
              name={field.name}
              onChipSort={(items) => {
                const itemsWithOrder = items.map((item, index) => {
                  return { ...item, order: index };
                });
                field.handleChange(itemsWithOrder);
              }}
              onRemoveChip={(chip) => {
                const matchingIndex = field.value.findIndex((data) => {
                  return data.id === chip.id;
                });
                field.removeValue(matchingIndex);
              }}
              onValueChange={(selectedCustomFields) => {
                field.handleChange(
                  selectedCustomFields.map((customField, index) => {
                    return {
                      ...customField,
                      order: index,
                    };
                  }),
                );

                const { success: isValidCustomField } = z
                  .array(baseCustomFieldSchema)
                  .safeParse(selectedCustomFields);

                if (!isValidCustomField) {
                  const lastIndex = selectedCustomFields.length - 1;
                  setCustomFieldToAddOrEdit(selectedCustomFields[lastIndex]);
                  showAddOrEditCustomFieldsDialog();
                }
              }}
              placeholder="Input custom fields..."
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

                          const indexToEdit = field.value.findIndex(
                            (customField) => {
                              return customField.id === item.id;
                            },
                          );
                          if (indexToEdit >= 0) {
                            setCustomFieldToAddOrEdit(item);
                            showAddOrEditCustomFieldsDialog();
                          }
                        }}
                        size="custom"
                        variant="ghost"
                      />
                    </RenderCustomField>
                  </div>
                );
              }}
              RenderItem={({
                item,
                multiple,
                SelectedIndicator,
                setDisplayItems,
              }) => {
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

                        if (typeof item.id === 'string') {
                          const filteredCustomFields = field.value.filter(
                            (customField) => {
                              return customField.id !== item.id;
                            },
                          );

                          field.handleChange(filteredCustomFields);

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
              value={comboboxValue}
              verifyShowNewItem={({ itemMatchingQuery, newItem }) => {
                return newItem.type !== itemMatchingQuery?.type;
              }}
            />
          </div>
        );
      }}
    </form.ArrayField>
  );
};
