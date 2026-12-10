import type { HideDialog } from '#/components/Dialog/hooks/useDialog';
import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import { useGetNumCollectionsWithCustomField } from '#/api/routes/collections/get-num-collections-with-custom-field/get-num-collections-with-custom-field.react-query';
import { useDeleteCustomFields } from '#/api/routes/custom-fields/delete-custom-fields/delete-custom-fields.react-query';
import { useInvalidateGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { ConfirmDeleteDialog } from '#/components/ConfirmDeleteDialog';
import { pluralize } from '#/helpers/pluralize';

import { customFieldTypeLabelsMap } from '../../../../CollectionsListCustomFieldsCell.constants';
import { useLastEditedCustomField } from '../../../../hooks/use-last-edited-custom-field';

export const DeleteCustomFieldDialog = (props: {
  form: CreateOrUpdateCollectionFormTypeDef;
  onClose: HideDialog;
}) => {
  const { form, onClose } = props;

  const lastEditedCustomField = useLastEditedCustomField();

  const id = Number(lastEditedCustomField.data?.id);

  const { data } = useGetNumCollectionsWithCustomField({
    placeholderData: {
      numAffectedCollections: 0,
    },
    requestArgs: {
      customFieldId: id,
    },
  });

  const { numAffectedCollections } = data;

  const invalidateGetCustomFields = useInvalidateGetCustomFields();

  const { onDeleteCustomFields } = useDeleteCustomFields();

  return (
    <form.Field name="records">
      {(field) => {
        const handleDelete = async () => {
          await onDeleteCustomFields({ ids: [id] });
          await invalidateGetCustomFields();

          const cleanedRecords = field.value.map((record) => {
            const filteredCustomFields = record.customFields.filter(
              (customField) => {
                return customField.id !== id;
              },
            );

            return { ...record, customFields: filteredCustomFields };
          });
          field.handleChange(cleanedRecords);

          onClose();
        };

        return (
          <ConfirmDeleteDialog hideDialog={onClose} onConfirm={handleDelete}>
            <div className="grid gap-4">
              <p className="text-center">
                Are you sure you want to delete this field?
              </p>

              <h4 className="text-center">
                {lastEditedCustomField.data?.name}{' '}
                <span className="text-theme-t2 text-[.7em]">
                  (
                  {lastEditedCustomField.data?.type
                    ? customFieldTypeLabelsMap[lastEditedCustomField.data.type]
                    : '-'}
                  )
                </span>
              </h4>

              {!!numAffectedCollections && (
                <div className="grid gap-1">
                  <p className="text-center text-sm text-theme-t1">
                    This will remove the field from {numAffectedCollections}{' '}
                    {pluralize('collection', numAffectedCollections)} and "
                    {lastEditedCustomField.data?.name}" details from all items
                    within.
                  </p>
                </div>
              )}

              <p className="max-w-100 text-theme-t2 text-sm text-center">
                Note: This will delete both the field and values, even if
                changes to your collection are dismissed.
              </p>
            </div>
          </ConfirmDeleteDialog>
        );
      }}
    </form.Field>
  );
};
