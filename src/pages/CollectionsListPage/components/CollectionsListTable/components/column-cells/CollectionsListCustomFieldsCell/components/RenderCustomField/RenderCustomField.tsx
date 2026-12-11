import type { PropsWithChildren } from 'react';

import type { CustomFieldTypeDef } from '#/api/db/db-tables-schema.types';
import type { CustomFieldDataForCollectionDef } from '#/api/routes/collections/get-paginated-collections/get-paginated-collections.types';

import { customFieldTypeItems } from './RenderCustomField.constants';

const getFieldItemLabel = (type: CustomFieldTypeDef) => {
  return (
    customFieldTypeItems.find((fieldItem) => {
      return fieldItem.id === type;
    })?.label || '-'
  );
};

export const RenderCustomField = (
  props: PropsWithChildren<{
    item: Omit<CustomFieldDataForCollectionDef<string | number>, 'order'>;
  }>,
) => {
  const { children, item } = props;

  const { id, name, type } = item;

  return (
    <>
      <span className="whitespace-nowrap" key={id}>
        <span>{name}</span>{' '}
        <span
          className={`${type ? 'text-theme-t2' : 'text-theme-t-alert'} text-xs leading-none`}
        >
          ({getFieldItemLabel(type)})
        </span>
      </span>
      {children}
    </>
  );
};
