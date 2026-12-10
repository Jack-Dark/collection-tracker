import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';

import { Button } from '#/components/Button';
import { useDialog } from '#/components/Dialog/hooks/useDialog';
import { Popover } from '#/components/Popover';

import type { BulkUpdateColumnHeaderPropsDef } from './BulkUpdateColumnHeader.types';

import { useEditingCollectionItemsRowIds } from '../../../../hooks/use-editing-collection-items-row-ids';
import { BulkUpdateDialog } from './components/BulkUpdateDialog';

export const BulkUpdateColumnHeader = (
  props: BulkUpdateColumnHeaderPropsDef,
) => {
  const { customField, form, isLastCustomFieldColumn } = props;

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

  return (
    <div
      className="flex gap-2 items-center justify-between"
      data-custom-field-id={customField.id}
    >
      <span className="whitespace-nowrap">{customField.name}</span>
      {isBulkUpdateEnabled && (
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
      )}
    </div>
  );
};
