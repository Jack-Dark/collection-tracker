import { useForm, useSelector } from '@tanstack/react-form';
import { useMemo } from 'react';

import type {
  CustomFieldFormSchemaDef,
  CustomFieldWithIdSchemaDef,
} from '#/api/routes/custom-fields/custom-fields.types';
import type { HideDialog } from '#/components/Dialog/hooks/useDialog';

import { useCreateCustomFields } from '#/api/routes/custom-fields/create-custom-fields/create-custom-fields.react-query';
import { addOrEditCustomFieldFormSchema } from '#/api/routes/custom-fields/custom-fields.schema';
import {
  useInvalidateGetCustomFields,
  useGetCustomFields,
} from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { useUpdateCustomFields } from '#/api/routes/custom-fields/update-custom-fields/update-custom-fields.react-query';
import { Button } from '#/components/Button';
import { Dialog } from '#/components/Dialog';
import { InputField } from '#/components/Fields/InputField';
import { SelectField } from '#/components/Fields/SelectField';
import { FormSubmitButton } from '#/components/FormSubmitButton';
import { useValidationFormOptions } from '#/hooks/use-validation-form-options';

import { customFieldTypeLabelsMap } from '../../../../CollectionsListCustomFieldsCell.constants';
import { customFieldTypeItems } from '../../../RenderCustomField/RenderCustomField.constants';

export const AddOrEditCustomFieldDialog = (props: {
  onCancel?: () => void | Promise<void>;
  onHideDialog: HideDialog;
  onSubmit: (value: CustomFieldWithIdSchemaDef) => void | Promise<void>;
  value: CustomFieldFormSchemaDef;
}) => {
  const { onCancel, onHideDialog, onSubmit, value } = props;

  const onSuccess = async ([record]: CustomFieldWithIdSchemaDef[]) => {
    await onSubmit(record);
    await invalidateGetCustomFields();
    onHideDialog();
  };

  const { onCreateCustomFields } = useCreateCustomFields({
    onSuccess,
  });
  const { onUpdateCustomFields } = useUpdateCustomFields({
    onSuccess,
  });

  const invalidateGetCustomFields = useInvalidateGetCustomFields();

  const validationFormOptions = useValidationFormOptions({
    defaultValues: value,
    schema: addOrEditCustomFieldFormSchema,
  });

  const form = useForm({
    ...validationFormOptions,
    formId: 'add-or-edit-custom-field',
    onSubmit: async ({ value }) => {
      const { id, name, type } = value;

      if (typeof id === 'string') {
        await onCreateCustomFields({
          records: [{ name, type }],
        });
      } else {
        await onUpdateCustomFields({
          records: [{ id, name, type }],
        });
      }
    },
  });

  const values = useSelector(form.atom, ({ values }) => {
    return values;
  });

  const isNewRecord = values.id === 'string';

  const { data: customFieldsInDb = [] } = useGetCustomFields({
    placeholderData: [],
    requestArgs: {},
  });

  const customFieldDataTypeItems = useMemo(() => {
    const customFieldsInDbWithSameName = customFieldsInDb.filter(
      ({ id, name }) => {
        return values.name === name && values.id !== id;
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
  }, [values.name, values.type]);

  const { isSubmitting } = useSelector(form.atom, ({ isSubmitting }) => {
    return { isSubmitting };
  });

  const handleOnCancel = async () => {
    await onCancel?.();
    onHideDialog();
  };

  return (
    <Dialog
      disableOnClose={isSubmitting}
      Footer={() => {
        return (
          <>
            <Button
              disabled={isSubmitting}
              onClick={handleOnCancel}
              text="Cancel"
              variant="mono"
            />
            <FormSubmitButton form={form} text="Save" />
          </>
        );
      }}
      Header={`${isNewRecord ? 'Create' : 'Edit'} Custom Field`}
      onClose={handleOnCancel}
    >
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
      >
        <div className="grid gap-4">
          <form.Field name="name">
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

          <form.Field name="type">
            {(typeField) => {
              const formattedValue:
                (typeof customFieldDataTypeItems)[number] | null =
                typeField.value
                  ? {
                      disabled: false,
                      id: typeField.value,
                      label: customFieldTypeLabelsMap[typeField.value],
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
            Note: This will {isNewRecord ? 'create the' : 'update your'} custom
            field, even if changes to your collection are dismissed.
          </p>
        </div>
      </form>
    </Dialog>
  );
};
