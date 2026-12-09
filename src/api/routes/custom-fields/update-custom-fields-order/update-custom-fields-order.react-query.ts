import type { GenericMutateQueryProps } from '#/api/react-query-hooks/use-generic-mutate-query/use-generic-mutate-query.types';

import { reactMutationKeys } from '#/api/react-query-hooks/react-query.constants';
import { useGenericMutateQuery } from '#/api/react-query-hooks/use-generic-mutate-query';

import type {
  UpdateCustomFieldsOrderResponseDef,
  UpdateCustomFieldsOrderRequestArgsDef,
} from './update-custom-fields-order.types';

import { updateCustomFieldsOrderServerFn } from './update-custom-fields-order.serverFn';

export const useUpdateCustomFieldsOrder = <
  TTransformedData = UpdateCustomFieldsOrderResponseDef,
>(
  props?: GenericMutateQueryProps<
    UpdateCustomFieldsOrderRequestArgsDef,
    UpdateCustomFieldsOrderResponseDef,
    TTransformedData
  >,
) => {
  const { onMutate: onUpdateCustomFieldsOrder, ...rest } =
    useGenericMutateQuery({
      fallbackErrorMessage: 'Unable to update custom fields order.',
      mutationFn: updateCustomFieldsOrderServerFn,
      mutationKey: [reactMutationKeys.customFields.order.update],
      ...props,
    });

  return { ...rest, onUpdateCustomFieldsOrder };
};
