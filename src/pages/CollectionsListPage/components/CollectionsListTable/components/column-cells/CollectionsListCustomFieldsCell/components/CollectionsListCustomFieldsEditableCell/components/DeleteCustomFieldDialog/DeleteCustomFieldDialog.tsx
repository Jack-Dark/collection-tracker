import { useForm } from '@tanstack/react-form';
import z from 'zod';

import type { CustomFieldWithIdSchemaDef } from '#/api/routes/custom-fields/custom-fields.types';
import type { HideDialog } from '#/components/Dialog/hooks/useDialog';

import { existingRecordIdSchema } from '#/api/global-schema';
import { useGetNumCollectionsWithCustomField } from '#/api/routes/collections/get-num-collections-with-custom-field/get-num-collections-with-custom-field.react-query';
import { useDeleteCustomFields } from '#/api/routes/custom-fields/delete-custom-fields/delete-custom-fields.react-query';
import { useInvalidateGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { ConfirmDeleteDialog } from '#/components/ConfirmDeleteDialog';
import { pluralize } from '#/helpers/pluralize';
import { useValidationFormOptions } from '#/hooks/use-validation-form-options';

import { customFieldTypeLabelsMap } from '../../../../CollectionsListCustomFieldsCell.constants';

export const DeleteCustomFieldDialog = (props: {
  onHideDialog: HideDialog;
  onSubmit: ({ id }: { id: number }) => void | Promise<void>;
  value: CustomFieldWithIdSchemaDef;
}) => {
  const { onHideDialog, onSubmit, value } = props;

  const { data } = useGetNumCollectionsWithCustomField({
    placeholderData: {
      numAffectedCollections: 0,
    },
    requestArgs: {
      customFieldId: value.id,
    },
  });

  const { numAffectedCollections } = data;

  const { onDeleteCustomFields } = useDeleteCustomFields({
    onSuccess: async () => {
      await invalidateGetCustomFields();
      await onSubmit(value);

      onHideDialog();
    },
  });

  const invalidateGetCustomFields = useInvalidateGetCustomFields();

  const validationFormOptions = useValidationFormOptions({
    defaultValues: value,
    schema: z.object({
      id: existingRecordIdSchema,
    }),
  });

  const form = useForm({
    ...validationFormOptions,
    formId: 'delete-custom-field',
    onSubmit: async ({ value }) => {
      const { id } = value;

      await onDeleteCustomFields({ ids: [id] });
    },
  });

  // return (
  // <form.Field name="records">
  //   {(field) => {
  //     const handleDelete = async () => {
  //       await onDeleteCustomFields({ ids: [id] });
  //       await invalidateGetCustomFields();

  //       const cleanedRecords = field.value.map((record) => {
  //         const filteredCustomFields = record.customFields.filter(
  //           (customField) => {
  //             return customField.id !== id;
  //           },
  //         );

  //         return { ...record, customFields: filteredCustomFields };
  //       });
  //       field.handleChange(cleanedRecords);

  //       onHideDialog();
  //     };

  return (
    <ConfirmDeleteDialog
      hideDialog={onHideDialog}
      onConfirm={async () => {
        await form.handleSubmit();
      }}
    >
      <div className="grid gap-4">
        <p className="text-center">
          Are you sure you want to delete this field?
        </p>

        <h4 className="text-center">
          {value.name}{' '}
          <span className="text-theme-t2 text-[.7em]">
            ({value.type ? customFieldTypeLabelsMap[value.type] : '-'})
          </span>
        </h4>

        {!!numAffectedCollections && (
          <div className="grid gap-1">
            <p className="text-center text-sm text-theme-t1">
              This will remove the field from {numAffectedCollections}{' '}
              {pluralize('collection', numAffectedCollections)} and "
              {value.name}" details from all items within.
            </p>
          </div>
        )}

        <p className="max-w-100 text-theme-t2 text-sm text-center">
          Note: This will delete both the field and values, even if changes to
          your collection are dismissed.
        </p>
      </div>
    </ConfirmDeleteDialog>
  );
};
