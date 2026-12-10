import CheckIcon from '@mui/icons-material/Check';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { v4 as uuidv4 } from 'uuid';
import z from 'zod';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type { CustomFieldDataForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import { baseCustomFieldSchema } from '#/api/routes/custom-fields/custom-fields.schema';
import { useGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { Button } from '#/components/Button';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { ComboboxField } from '#/components/Fields/ComboboxField';
import { useEditingCollectionsRowIds } from '#/pages/CollectionsListPage/hooks/use-editing-collections-row-ids';

import { useLastEditedCustomField } from '../../hooks/use-last-edited-custom-field';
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

  const lastEditedCustomField = useLastEditedCustomField();

  const { data: customFieldsInDb } = useGetCustomFields({
    enabled: isEditingRow,
    placeholderData: [],
    requestArgs: {},
  });

  const [showAddOrEditCustomFieldsDialog, hideAddOrEditCustomFieldsDialog] =
    useDialog(() => {
      return (
        <AddOrEditCustomFieldDialog
          form={form}
          onClose={hideAddOrEditCustomFieldsDialog}
          rowIndex={rowIndex}
        />
      );
    }, []);

  const [
    showConfirmDeleteCustomFieldDialog,
    hideConfirmDeleteCustomFieldDialog,
  ] = useDialog(() => {
    return (
      <DeleteCustomFieldDialog
        form={form}
        onClose={hideConfirmDeleteCustomFieldDialog}
      />
    );
  }, []);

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
                const index = field.value.length;
                const newRecord = {
                  id: uuidv4() as unknown as number,
                  name: trimmedQuery,
                  order: index,
                  type: null as unknown as CustomFieldTypeDef,
                } satisfies CustomFieldDataForCollectionDef;

                lastEditedCustomField.setIndex(index);
                lastEditedCustomField.setData(newRecord);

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
              onValueChange={(customFields) => {
                const lastAddedIndex = customFields.findIndex((customField) => {
                  return customField.id === lastEditedCustomField.data?.id;
                });

                if (lastAddedIndex >= 0) {
                  lastEditedCustomField.setIndex(lastAddedIndex);
                } else {
                  lastEditedCustomField.setIndex(undefined);
                }

                const { success } = z
                  .array(baseCustomFieldSchema)
                  .safeParse(customFields);

                if (!success) {
                  showAddOrEditCustomFieldsDialog();
                }

                form.setFieldValue(
                  field.name,
                  customFields.map((customField, index) => {
                    return {
                      ...customField,
                      order: index,
                    };
                  }),
                );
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
                            lastEditedCustomField.setIndex(indexToEdit);
                            lastEditedCustomField.setData({
                              ...item,
                              order: indexToEdit,
                            });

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
              RenderItem={({ item, multiple, SelectedIndicator }) => {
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
                          lastEditedCustomField.setIndex(undefined);
                          lastEditedCustomField.setData(undefined);
                        } else {
                          const itemIndex = field.value.findIndex(
                            (customField) => {
                              return customField.id === item.id;
                            },
                          );

                          lastEditedCustomField.setIndex(itemIndex);
                          lastEditedCustomField.setData({
                            ...item,
                            order: itemIndex,
                          });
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
