import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import EditIcon from '@mui/icons-material/Edit';
import { useLayoutEffect, useState } from 'react';

import type { OrderedCustomFieldForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CollectionToCustomFieldLinkRecordDef } from '#/api/routes/collections/update-collections-to-custom-fields-links/update-collections-to-custom-fields-links.types';

import { useInvalidateGetCollectionDetailsById } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useUpdateCollectionsToCustomFieldsLinks } from '#/api/routes/collections/update-collections-to-custom-fields-links/update-collections-to-custom-fields-links.react-query';
import { Button } from '#/components/Button';
import { Dialog } from '#/components/Dialog';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { Popover } from '#/components/Popover';
import { useCollectionDetailsRouteData } from '#/pages/CollectionDetailsPage/hooks/use-collection-details-route-data';
import { CustomFieldsCombobox } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/components/CollectionsListCustomFieldsEditableCell/components/CustomFieldsCombobox';

import type { BulkUpdateColumnHeaderPropsDef } from './BulkUpdateColumnHeader.types';

import { useEditingCollectionItemsRowIds } from '../../../../hooks/use-editing-collection-items-row-ids';
import { BulkUpdateDialog } from './components/BulkUpdateDialog';

export const BulkUpdateColumnHeader = (
  props: BulkUpdateColumnHeaderPropsDef,
) => {
  const { currentCustomFields, customField, form, isLastCustomFieldColumn } =
    props;

  const { isBulkUpdateEnabled } = useEditingCollectionItemsRowIds();

  const [showBulkUpdateDialog, hideBulkUpdateDialog] = useDialog(() => {
    return (
      <BulkUpdateDialog
        customField={customField}
        form={form}
        hideDialog={hideBulkUpdateDialog}
      />
    );
  }, []);

  const invalidateGetCollectionDetailsById =
    useInvalidateGetCollectionDetailsById();

  const { collectionId } = useCollectionDetailsRouteData();

  const { isPending, onUpdateCollectionsToCustomFieldsLinks } =
    useUpdateCollectionsToCustomFieldsLinks({
      onSuccess: async () => {
        hideSelectCustomFieldsDialog();
        await invalidateGetCollectionDetailsById();
      },
    });

  const [showSelectCustomFieldsDialog, hideSelectCustomFieldsDialog] =
    useDialog(() => {
      const [selectedCustomFields, setSelectedCustomFields] =
        useState<OrderedCustomFieldForCollectionDef[]>(currentCustomFields);

      useLayoutEffect(() => {
        setSelectedCustomFields(currentCustomFields);
      }, [currentCustomFields]);

      return (
        <Dialog
          disableOnClose={isPending}
          Footer={() => {
            return (
              <>
                <Button
                  disabled={isPending}
                  onClick={hideSelectCustomFieldsDialog}
                  text="Cancel"
                  variant="mono"
                />
                <Button
                  onClick={async () => {
                    const records = selectedCustomFields.map(
                      ({ id, order }) => {
                        return {
                          collectionId,
                          customFieldId: id,
                          order,
                        } satisfies CollectionToCustomFieldLinkRecordDef;
                      },
                    );

                    await onUpdateCollectionsToCustomFieldsLinks({
                      records,
                    });
                  }}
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
              setSelectedCustomFields(selectedItems);
            }}
            onDelete={({ selectedItems }) => {
              setSelectedCustomFields(selectedItems);
            }}
            onRemove={({ selectedItems }) => {
              setSelectedCustomFields(selectedItems);
            }}
            onSelect={(selectedItems) => {
              setSelectedCustomFields(selectedItems);
            }}
            value={selectedCustomFields}
          />
        </Dialog>
      );
    }, [currentCustomFields, isPending]);

  return (
    <div
      className="flex gap-2 items-center justify-between"
      data-custom-field-id={customField.id}
    >
      <span className="whitespace-nowrap">{customField.name}</span>
      {isBulkUpdateEnabled ? (
        <Popover
          description="Bulk Update"
          isTriggerButton
          Trigger={() => {
            return (
              <Button
                icon={
                  <DynamicFeedIcon
                    className="cursor-pointer"
                    fontSize="inherit"
                  />
                }
                onClick={showBulkUpdateDialog}
                size="xs"
                variant="secondary"
              />
            );
          }}
        />
      ) : (
        isLastCustomFieldColumn && (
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
        )
      )}
    </div>
  );
};
