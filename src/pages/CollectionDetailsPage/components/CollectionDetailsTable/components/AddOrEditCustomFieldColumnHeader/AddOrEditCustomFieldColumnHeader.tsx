import EditIcon from '@mui/icons-material/Edit';
import { useState } from 'react';

import type { OrderedCustomFieldForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CollectionToCustomFieldLinkRecordDef } from '#/api/routes/collections/update-collections-to-custom-fields-links/update-collections-to-custom-fields-links.types';

import { useInvalidateGetCollectionDetailsById } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useInvalidateGetPaginatedCollections } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.react-query';
import { useUpdateCollectionsToCustomFieldsLinks } from '#/api/routes/collections/update-collections-to-custom-fields-links/update-collections-to-custom-fields-links.react-query';
import { Button } from '#/components/Button';
import { Dialog } from '#/components/Dialog';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { Popover } from '#/components/Popover';
import { useCollectionDetailsRouteData } from '#/pages/CollectionDetailsPage/hooks/use-collection-details-route-data';
import { CustomFieldsCombobox } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/components/CollectionsListCustomFieldsEditableCell/components/CustomFieldsCombobox';

export const AddOrEditCustomFieldColumnHeader = (props: {
  customFields: OrderedCustomFieldForCollectionDef[];
}) => {
  const { customFields } = props;

  const [showSelectCustomFieldsDialog, hideSelectCustomFieldsDialog] =
    useDialog(() => {
      const { collectionId } = useCollectionDetailsRouteData();

      const [orderedCustomFields, setOrderedCustomFields] =
        useState<OrderedCustomFieldForCollectionDef[]>(customFields);

      const [customFieldDeleted, setCustomFieldDeleted] =
        useState<boolean>(false);

      const invalidateGetCollectionDetailsById =
        useInvalidateGetCollectionDetailsById();
      const invalidateGetPaginatedCollections =
        useInvalidateGetPaginatedCollections();

      const { isPending, onUpdateCollectionsToCustomFieldsLinks } =
        useUpdateCollectionsToCustomFieldsLinks({
          onSuccess: async () => {
            hideSelectCustomFieldsDialog();
            await invalidateGetPaginatedCollections();
            if (customFieldDeleted) {
              await invalidateGetCollectionDetailsById();
            } else {
              await invalidateGetCollectionDetailsById({ id: collectionId });
            }
          },
        });

      const handleCancel = async () => {
        if (customFieldDeleted) {
          await invalidateGetPaginatedCollections();
          await invalidateGetCollectionDetailsById();
        }
        setOrderedCustomFields(customFields);
        hideSelectCustomFieldsDialog();
      };

      const handleSave = async () => {
        const records = orderedCustomFields.map(({ id, order }) => {
          return {
            collectionId,
            customFieldId: id,
            order,
          } satisfies CollectionToCustomFieldLinkRecordDef;
        });

        await onUpdateCollectionsToCustomFieldsLinks({
          records,
        });
      };

      return (
        <Dialog
          disableOnClose={isPending}
          Footer={() => {
            return (
              <>
                <Button
                  disabled={isPending}
                  onClick={handleCancel}
                  text="Cancel"
                  variant="mono"
                />
                <Button
                  onClick={handleSave}
                  processing={isPending}
                  text="Save"
                />
              </>
            );
          }}
          Header="Select Custom Fields"
          onClose={hideSelectCustomFieldsDialog}
        >
          <CustomFieldsCombobox
            onAddOrEdit={({ selectedItems }) => {
              setOrderedCustomFields(selectedItems);
            }}
            onDelete={({ selectedItems }) => {
              setCustomFieldDeleted(true);
              setOrderedCustomFields(selectedItems);
            }}
            onRemove={({ selectedItems }) => {
              setOrderedCustomFields(selectedItems);
            }}
            onSelect={(selectedItems) => {
              setOrderedCustomFields(selectedItems);
            }}
            value={orderedCustomFields}
          />
        </Dialog>
      );
    }, [customFields]);

  return (
    <Popover
      description="Add or edit custom fields"
      isTriggerButton
      Trigger={() => {
        return (
          <Button
            icon={<EditIcon fontSize="inherit" />}
            onClick={showSelectCustomFieldsDialog}
            size="xs"
            variant="secondary"
          />
        );
      }}
    />
  );
};
