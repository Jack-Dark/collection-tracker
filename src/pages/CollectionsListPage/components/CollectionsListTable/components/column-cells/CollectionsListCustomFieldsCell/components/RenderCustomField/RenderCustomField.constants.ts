import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';

import { customFieldTypeLabelsMap } from '../../CollectionsListCustomFieldsCell.constants';

export const customFieldTypeItems = [
  {
    id: null as unknown as CustomFieldTypeDef,
    label: 'Select data type...',
  },
  ...(['number', 'string', 'boolean'] as const).map((type) => {
    return {
      id: type,
      label: customFieldTypeLabelsMap[type],
    };
  }),
] satisfies {
  id: CustomFieldTypeDef;
  label: string;
}[];
