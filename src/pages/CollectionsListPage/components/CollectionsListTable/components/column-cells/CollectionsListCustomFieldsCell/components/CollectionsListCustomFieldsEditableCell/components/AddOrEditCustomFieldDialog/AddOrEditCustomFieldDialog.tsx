import { useMemo } from 'react';

import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import { useCreateCustomFields } from '#/api/routes/custom-fields/create-custom-fields/create-custom-fields.react-query';
import { customFieldFormSchema } from '#/api/routes/custom-fields/custom-fields.schema';
import {
  useInvalidateGetCustomFields,
  useGetCustomFields,
} from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { useUpdateCustomFields } from '#/api/routes/custom-fields/update-custom-fields/update-custom-fields.react-query';
import { Button } from '#/components/Button';
import { Dialog } from '#/components/Dialog';
import { InputField } from '#/components/Fields/InputField';
import { SelectField } from '#/components/Fields/SelectField';
import { useSpinner } from '#/components/FullPageLoadingSpinner/useSpinner';

import { customFieldTypeLabelsMap } from '../../../../CollectionsListCustomFieldsCell.constants';
import { useLastEditedCustomField } from '../../../../hooks/use-last-edited-custom-field';
import { customFieldTypeItems } from '../../../RenderCustomField/RenderCustomField.constants';

export const AddOrEditCustomFieldDialog = (props: {
  form: CreateOrUpdateCollectionFormTypeDef;
  onClose: () => void;
  rowIndex: number;
}) => {
  const { form, onClose, rowIndex } = props;

  const lastEditedCustomField = useLastEditedCustomField();

  const { onInterceptProcessingRequest, processing } = useSpinner();
  const { onCreateCustomFields } = useCreateCustomFields();
  const { onUpdateCustomFields } = useUpdateCustomFields();

  const invalidateGetCustomFields = useInvalidateGetCustomFields();

  const isNewRecord = typeof lastEditedCustomField.data?.id === 'string';

  const { data: customFieldsInDb = [] } = useGetCustomFields({
    placeholderData: [],
    requestArgs: {},
  });

  const customFieldDataTypeItems = useMemo(() => {
    const customFieldsInDbWithSameName = customFieldsInDb.filter(
      ({ id, name }) => {
        return (
          name === lastEditedCustomField.data?.name &&
          id !== lastEditedCustomField.data?.id
        );
      },
    );

    const typeItemsWithDisabledStates = customFieldTypeItems.map(
      (fieldDataTypeItem) => {
        const isPlaceholderItem = !fieldDataTypeItem.id;

        if (isPlaceholderItem) {
          return { ...fieldDataTypeItem, disabled: true };
        }

        const matchesExistingCustomField = customFieldsInDbWithSameName.some(
          ({ type }) => {
            return type === fieldDataTypeItem.id;
          },
        );

        return { ...fieldDataTypeItem, disabled: matchesExistingCustomField };
      },
    );

    return typeItemsWithDisabledStates;
  }, [lastEditedCustomField.data?.name, lastEditedCustomField.data?.type]);

  return (
    <form.ArrayField name={`records[${rowIndex}].customFields`}>
      {({ removeValue, replaceValue }) => {
        return lastEditedCustomField.index === undefined ? null : (
          <form.Field
            name={`records[${rowIndex}].customFields[${lastEditedCustomField.index}]`}
          >
            {(customFieldField) => {
              const onCancel = () => {
                if (
                  lastEditedCustomField.index !== undefined &&
                  lastEditedCustomField.data
                ) {
                  onClose();

                  if (typeof lastEditedCustomField.data?.id === 'string') {
                    removeValue(lastEditedCustomField.index);
                  } else {
                    // ? data is constructed this way to solve type conflict with ID
                    replaceValue(lastEditedCustomField.index, {
                      ...lastEditedCustomField.data,
                      id: lastEditedCustomField.data?.id,
                    });
                  }
                }
              };

              const onSave = async () => {
                await onInterceptProcessingRequest(async () => {
                  if (lastEditedCustomField.index !== undefined) {
                    const customField = customFieldField.value;
                    const { id, name, order, type } = customField;

                    if (typeof id === 'string') {
                      const [newRecord] = await onCreateCustomFields({
                        records: [{ name, type }],
                      });

                      replaceValue(lastEditedCustomField.index, {
                        id: newRecord.id,
                        name: newRecord.name,
                        order,
                        type: newRecord.type,
                      });
                    } else {
                      await onUpdateCustomFields({
                        records: [{ id, name, type }],
                      });
                    }

                    await invalidateGetCustomFields();
                    onClose();
                  }
                });
              };

              const isValid = customFieldFormSchema.validate(
                customFieldField.value,
              );

              return lastEditedCustomField.index === undefined ? null : (
                <Dialog
                  disableOnClose={processing}
                  Footer={() => {
                    return (
                      <>
                        <Button
                          disabled={processing}
                          onClick={onCancel}
                          text="Cancel"
                          variant="mono"
                        />
                        <Button
                          disabled={!isValid}
                          onClick={onSave}
                          processing={processing}
                          text="Save"
                        />
                      </>
                    );
                  }}
                  Header={`${isNewRecord ? 'Create' : 'Edit'} Custom Field`}
                  onClose={onCancel}
                >
                  <div className="grid gap-4">
                    <form.Field
                      name={`records[${rowIndex}].customFields[${lastEditedCustomField.index}].name`}
                    >
                      {(nameField) => {
                        return (
                          <InputField
                            error={nameField.errors}
                            Label="Field Name"
                            name={nameField.name}
                            onValueChange={(value) => {
                              nameField.handleChange(value);
                            }}
                            placeholder="Input column name..."
                            value={nameField.value}
                          />
                        );
                      }}
                    </form.Field>

                    <form.Field
                      name={`records[${rowIndex}].customFields[${lastEditedCustomField.index}].type`}
                    >
                      {(typeField) => {
                        const formattedValue:
                          (typeof customFieldDataTypeItems)[number] | null =
                          typeField.value
                            ? {
                                disabled: false,
                                id: typeField.value,
                                label:
                                  customFieldTypeLabelsMap[typeField.value],
                              }
                            : null;

                        return (
                          <SelectField
                            autoFocus={!typeField.value}
                            error={typeField.errors}
                            items={customFieldDataTypeItems}
                            Label="Input Type"
                            name={typeField.name}
                            onValueChange={(value) => {
                              const type = value?.id;
                              if (type) {
                                typeField.handleChange(type);
                              }
                            }}
                            placeholder="Select data type..."
                            value={formattedValue}
                          />
                        );
                      }}
                    </form.Field>

                    <p className="max-w-100 text-theme-t2 text-sm text-center">
                      Note: This will{' '}
                      {isNewRecord ? 'create the' : 'update your'} custom field,
                      even if changes to your collection are dismissed.
                    </p>
                  </div>
                </Dialog>
              );
            }}
          </form.Field>
        );
      }}
    </form.ArrayField>
  );
};
