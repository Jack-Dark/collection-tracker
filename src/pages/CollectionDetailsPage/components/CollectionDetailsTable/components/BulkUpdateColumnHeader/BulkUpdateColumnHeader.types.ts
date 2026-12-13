import type {
  CustomFieldDataForCollectionDef,
  OrderedCustomFieldForCollectionDef,
} from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CreateOrUpdateCollectionItemFormTypeDef } from '#/pages/CollectionDetailsPage/CollectionDetailsPage.types';

export type BulkUpdateColumnHeaderPropsDef = {
  currentCustomFields: OrderedCustomFieldForCollectionDef[];
  customField: CustomFieldDataForCollectionDef<number>;
  form: CreateOrUpdateCollectionItemFormTypeDef;
  isLastCustomFieldColumn: boolean;
};
