import _ from 'lodash';

export const sortCustomFieldsByOrder = <
  TData extends { id: string | number; order: number },
>(
  customFields: TData[],
) => {
  return _.sortBy(customFields, 'order');
};
