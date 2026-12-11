import AddIcon from '@mui/icons-material/Add';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type { CustomFieldWithIdSchemaDef } from '#/api/routes/custom-fields/custom-fields.types';
import type { TValueRecordDef } from '#/components/Fields/ComboboxField/ComboboxField.types';

import { useInvalidateGetCollectionDetailsById } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useGetCustomFields } from '#/api/routes/custom-fields/get-custom-fields/get-custom-fields.react-query';
import { useUpdateCustomFieldsOrder } from '#/api/routes/custom-fields/update-custom-fields-order/update-custom-fields-order.react-query';
import { Button } from '#/components/Button';
import { Dialog } from '#/components/Dialog';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { ComboboxField } from '#/components/Fields/ComboboxField';
import { LoadingSpinner } from '#/components/FullPageLoadingSpinner/components/LoadingSpinner';
import { Popover } from '#/components/Popover';
import { useCollectionDetailsRouteData } from '#/pages/CollectionDetailsPage/hooks/use-collection-details-route-data';
import { AddOrEditCustomFieldDialog } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/components/CollectionsListCustomFieldsEditableCell/components/AddOrEditCustomFieldDialog';
import { RenderCustomField } from '#/pages/CollectionsListPage/components/CollectionsListTable/components/column-cells/CollectionsListCustomFieldsCell/components/RenderCustomField';

import type { BulkUpdateColumnHeaderPropsDef } from './BulkUpdateColumnHeader.types';

import { useEditingCollectionItemsRowIds } from '../../../../hooks/use-editing-collection-items-row-ids';
import { BulkUpdateDialog } from './components/BulkUpdateDialog';

export const BulkUpdateColumnHeader = (
  props: BulkUpdateColumnHeaderPropsDef,
) => {
  const {
    currentCustomFieldIds,
    customField,
    customFieldColumnIndex,
    form,
    isLastCustomFieldColumn,
  } = props;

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

  const { isPending: isUpdatingCustomFieldsOrder, onUpdateCustomFieldsOrder } =
    useUpdateCustomFieldsOrder({
      onSuccess: async () => {
        hideSelectCustomFieldDialog();
        await invalidateGetCollectionDetailsById();
      },
    });

  const [customFieldToAdd, setCustomFieldToAdd] = useState<
    CustomFieldWithIdSchemaDef | undefined
  >();

  const { data: customFieldsInDb, isFetching: isFetchingCustomFields } =
    useGetCustomFields({
      enabled: !!customFieldToAdd,
      placeholderData: [],
      requestArgs: {},
      select: (items) => {
        return items.map((item) => {
          const isApplied = currentCustomFieldIds.some((id) => {
            return id === item.id;
          });

          return { ...item, disabled: isApplied } satisfies TValueRecordDef;
        });
      },
    });

  const [showSelectCustomFieldDialog, hideSelectCustomFieldDialog] =
    useDialog(() => {
      return (
        customFieldToAdd && (
          <Dialog
            disableOnClose={isUpdatingCustomFieldsOrder}
            Footer={() => {
              return (
                <>
                  <Button
                    disabled={isUpdatingCustomFieldsOrder}
                    onClick={hideSelectCustomFieldDialog}
                    text="Cancel"
                    variant="mono"
                  />
                  <Button
                    onClick={async () => {
                      await onUpdateCustomFieldsOrder([
                        {
                          collectionId,
                          customFieldId: customFieldToAdd.id,
                          order: customFieldColumnIndex + 1,
                        },
                      ]);
                    }}
                    processing={isUpdatingCustomFieldsOrder}
                    text="Save"
                  />
                </>
              );
            }}
            Header="Add Custom Field"
            onClose={hideSelectCustomFieldDialog}
          >
            {isFetchingCustomFields ? (
              <LoadingSpinner />
            ) : (
              <ComboboxField
                allowCreatable
                ariaLabel="Custom Field"
                autoFocus
                caseSensitiveCreation
                createNewItem={(trimmedQuery) => {
                  const newRecord = {
                    id: uuidv4() as unknown as number,
                    name: trimmedQuery,
                    type: null as unknown as CustomFieldTypeDef,
                  } satisfies CustomFieldWithIdSchemaDef;

                  return newRecord;
                }}
                idProperty="id"
                inputValue={customFieldToAdd.name}
                isItemEqualToValue={(item, value) => {
                  return item?.id === value?.id;
                }}
                items={customFieldsInDb}
                Label="Custom Field"
                labelProperty="name"
                onValueChange={async (selectedCustomField) => {
                  if (selectedCustomField) {
                    setCustomFieldToAdd(selectedCustomField);

                    if (typeof selectedCustomField.id === 'string') {
                      showAddCustomFieldDialog();
                      hideSelectCustomFieldDialog();
                    }
                  }
                }}
                placeholder="Input custom field..."
                RenderItem={({ item }) => {
                  return <RenderCustomField item={item} />;
                }}
                verifyShowNewItem={({ itemMatchingQuery, newItem }) => {
                  return newItem.type !== itemMatchingQuery?.type;
                }}
              />
            )}
          </Dialog>
        )
      );
    }, [customFieldToAdd, customFieldsInDb, isFetchingCustomFields]);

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
                    showSelectCustomFieldDialog();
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
