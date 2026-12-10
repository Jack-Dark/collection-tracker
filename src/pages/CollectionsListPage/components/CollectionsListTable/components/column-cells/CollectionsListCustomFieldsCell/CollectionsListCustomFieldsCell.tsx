import type { CreateOrUpdateCollectionFormTypeDef } from '#/pages/CollectionsListPage/CollectionsListPage.types';

import { EmptyCellValue } from '#/components/Table/components/EmptyCellValue';
import { useEditingCollectionsRowIds } from '#/pages/CollectionsListPage/hooks/use-editing-collections-row-ids';

import { CollectionsListCustomFieldsEditableCell } from './components/CollectionsListCustomFieldsEditableCell';
import { RenderCustomField } from './components/RenderCustomField';

export const CollectionsListCustomFieldsCell = (props: {
  form: CreateOrUpdateCollectionFormTypeDef;
  rowId: string;
  rowIndex: number;
}) => {
  const { form, rowId, rowIndex } = props;

  const { getIsEditingRowId } = useEditingCollectionsRowIds();

  const isEditingRow = getIsEditingRowId(rowId);

  return (
    <form.ArrayField name={`records[${rowIndex}].customFields`}>
      {(field) => {
        return isEditingRow ? (
          <CollectionsListCustomFieldsEditableCell
            form={form}
            rowId={rowId}
            rowIndex={rowIndex}
          />
        ) : field.value.length ? (
          field.value.map((customField) => {
            return (
              <span
                className="group/controls flex items-center gap-2 flex-wrap"
                key={customField.id}
              >
                <RenderCustomField item={customField} />
              </span>
            );
          })
        ) : (
          <EmptyCellValue />
        );
      }}
    </form.ArrayField>
  );
};
