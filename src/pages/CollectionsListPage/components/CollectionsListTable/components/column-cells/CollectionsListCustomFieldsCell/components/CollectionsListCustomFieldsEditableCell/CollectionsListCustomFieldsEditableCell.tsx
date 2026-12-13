import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import type {
  OnAddOrEditCustomField,
  OnDeleteCustomField,
} from './components/CustomFieldsCombobox/CustomFieldsCombobox.types';

import { CustomFieldsCombobox } from './components/CustomFieldsCombobox';

export const CollectionsListCustomFieldsEditableCell = (props: {
  form: CreateOrUpdateCollectionFormTypeDef;
  rowIndex: number;
}) => {
  const { form, rowIndex } = props;

  return (
    <form.Field name="records">
      {(recordsField) => {
        const onDelete: OnDeleteCustomField = ({ deletedItem }) => {
          const updatedRecords = recordsField.value.map((record) => {
            const filteredCustomFields = record.customFields.filter(
              (customField) => {
                return customField.id !== deletedItem.id;
              },
            );

            return {
              ...record,
              customFields: filteredCustomFields,
            };
          });

          recordsField.handleChange(updatedRecords);
        };

        return (
          <form.ArrayField name={`records[${rowIndex}].customFields`}>
            {(customFieldsField) => {
              const onAddOrEdit: OnAddOrEditCustomField = ({
                addedItem,
                selectedItems,
                updatedItem,
              }) => {
                if (addedItem) {
                  customFieldsField.handleChange(selectedItems);
                } else {
                  const updatedRecords = recordsField.value.map(
                    ({ customFields, ...rest }) => {
                      const updatedCustomFields = customFields.map(
                        (existingCustomField, order) => {
                          const isSameCustomField =
                            existingCustomField.id === updatedItem.id;

                          return isSameCustomField
                            ? { ...updatedItem, order }
                            : existingCustomField;
                        },
                      );

                      return {
                        ...rest,
                        customFields: updatedCustomFields,
                      };
                    },
                  );

                  recordsField.handleChange(updatedRecords);
                }
              };

              return (
                <div className="w-full max-w-80">
                  <CustomFieldsCombobox
                    error={customFieldsField.errors}
                    onAddOrEdit={onAddOrEdit}
                    onDelete={onDelete}
                    onRemove={({ removedIndex }) => {
                      customFieldsField.removeValue(removedIndex);
                    }}
                    onSelect={customFieldsField.handleChange}
                    value={customFieldsField.value}
                  />
                </div>
              );
            }}
          </form.ArrayField>
        );
      }}
    </form.Field>
  );
};
