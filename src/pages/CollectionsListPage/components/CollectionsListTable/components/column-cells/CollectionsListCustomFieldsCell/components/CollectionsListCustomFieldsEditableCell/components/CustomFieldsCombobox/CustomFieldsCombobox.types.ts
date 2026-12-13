import type { CustomFieldDataForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { ComboboxFieldPropsDef } from '#/components/Fields/ComboboxField/ComboboxField.types';

export type CustomFieldsComboboxPropsDef = Partial<
  ComboboxFieldPropsDef<CustomFieldDataForCollectionDef, true>
> & {
  onAddOrEdit: OnAddOrEditCustomField;
  onDelete: OnDeleteCustomField;
  onRemove: OnRemoveCustomField;
  onSelect: OnSelectCustomField;
  value: Readonly<CustomFieldDataForCollectionDef[]>;
};

export type OnAddOrEditCustomField = (
  props: {
    selectedItems: CustomFieldDataForCollectionDef[];
  } & (
    | {
        addedItem: CustomFieldDataForCollectionDef;
        updatedItem?: never;
      }
    | {
        addedItem?: never;
        updatedItem: CustomFieldDataForCollectionDef;
      }
  ),
) => Promise<void> | void;

export type OnDeleteCustomField = (props: {
  deletedItem: CustomFieldDataForCollectionDef;
  selectedItems: CustomFieldDataForCollectionDef[];
}) => Promise<void> | void;

export type OnRemoveCustomField = (props: {
  removedIndex: number;
  selectedItems: CustomFieldDataForCollectionDef[];
}) => void;

export type OnSelectCustomField = (
  items: CustomFieldDataForCollectionDef[],
) => Promise<void> | void;
