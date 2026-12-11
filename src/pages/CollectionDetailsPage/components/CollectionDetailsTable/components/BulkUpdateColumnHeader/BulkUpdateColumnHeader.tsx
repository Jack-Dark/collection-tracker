import AddIcon from '@mui/icons-material/Add';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type { CustomFieldWithIdSchemaDef } from '#/api/routes/custom-fields/custom-fields.types';

import { useInvalidateGetCollectionDetailsById } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useUpdateCustomFieldsOrder } from '#/api/routes/custom-fields/update-custom-fields-order/update-custom-fields-order.react-query';
import { Button } from '#/components/Button';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { Popover } from '#/components/Popover';
import { useCollectionDetailsRouteData } from '#/pages/CollectionDetailsPage/hooks/use-collection-details-route-data';
import { AddOrEditCustomFieldDialog } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/components/CollectionsListCustomFieldsEditableCell/components/AddOrEditCustomFieldDialog';

import type { BulkUpdateColumnHeaderPropsDef } from './BulkUpdateColumnHeader.types';

import { useEditingCollectionItemsRowIds } from '../../../../hooks/use-editing-collection-items-row-ids';
import { BulkUpdateDialog } from './components/BulkUpdateDialog';

export const BulkUpdateColumnHeader = (
  props: BulkUpdateColumnHeaderPropsDef,
) => {
  const { customField, customFieldColumnIndex, form, isLastCustomFieldColumn } =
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

  const { onUpdateCustomFieldsOrder } = useUpdateCustomFieldsOrder();

  const [customFieldToAdd, setCustomFieldToAdd] = useState<
    CustomFieldWithIdSchemaDef | undefined
  >();

  // TODO - BUG - MUTATION IN FORM SUBMIT IS CALLED TWICE. FORM IS NOT SUBMITTED TWICE
  // TODO - IMPROVEMENT: ADD ABILITY TO SELECT EXISTING CUSTOM COLUMN OR CREATE A NEW ONE
  const [showAddCustomFieldDialog, hideAddCustomFieldDialog] = useDialog(() => {
    return (
      customFieldToAdd && (
        <AddOrEditCustomFieldDialog
          onHideDialog={hideAddCustomFieldDialog}
          onSubmit={async (customField) => {
            await onUpdateCustomFieldsOrder([
              {
                collectionId,
                customFieldId: customField.id,
                order: customFieldColumnIndex + 1,
              },
            ]);
            await invalidateGetCollectionDetailsById();
          }}
          value={customFieldToAdd}
        />
      )
    );
  }, [customFieldToAdd]);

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
            description="Add new custom field"
            isTriggerButton
            Trigger={() => {
              return (
                <Button
                  icon={<AddIcon fontSize="inherit" />}
                  onClick={() => {
                    setCustomFieldToAdd({
                      id: uuidv4() as unknown as number,
                      name: '',
                      type: null as unknown as CustomFieldTypeDef,
                    });
                    showAddCustomFieldDialog();
                  }}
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
