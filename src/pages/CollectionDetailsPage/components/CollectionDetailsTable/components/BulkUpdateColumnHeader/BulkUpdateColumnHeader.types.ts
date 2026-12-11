import type { CustomFieldDataForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';
import type { CreateOrUpdateCollectionItemFormTypeDef } from '#/pages/CollectionDetailsPage/CollectionDetailsPage.types';

export type BulkUpdateColumnHeaderPropsDef = {
  currentCustomFieldIds: number[];
  customField: CustomFieldDataForCollectionDef<number>;
  customFieldColumnIndex: number;
  form: CreateOrUpdateCollectionItemFormTypeDef;
  isLastCustomFieldColumn: boolean;
};
