import type { GenericMutateQueryProps } from '#/api/react-query-hooks/use-generic-mutate-query/use-generic-mutate-query.types';

import { reactMutationKeys } from '#/api/react-query-hooks/react-query.constants';
import { useGenericMutateQuery } from '#/api/react-query-hooks/use-generic-mutate-query';

import type {
  UpdateCollectionsToCustomFieldsLinksArgsDef,
  UpdateCollectionsToCustomFieldsLinksResponseDef,
} from './update-collections-to-custom-fields-links.types';

import { useInvalidateGetNavMenuCollections } from '../get-nav-menu-collections/get-nav-menu-collections.react-query';
import { useInvalidateGetPaginatedCollections } from '../get-paginated-collections/get-paginated-collections.react-query';
import { updateCollectionsToCustomFieldsLinksServerFn } from './update-collections-to-custom-fields-links.serverFn';

export const useUpdateCollectionsToCustomFieldsLinks = <
  TTransformedData = UpdateCollectionsToCustomFieldsLinksResponseDef,
>(
  props?: GenericMutateQueryProps<
    UpdateCollectionsToCustomFieldsLinksArgsDef,
    UpdateCollectionsToCustomFieldsLinksResponseDef,
    TTransformedData
  >,
) => {
  const invalidateGetPaginatedCollections =
    useInvalidateGetPaginatedCollections();

  const invalidateGetNavMenuCollections = useInvalidateGetNavMenuCollections();

  const { onMutate: onUpdateCollectionsToCustomFieldsLinks, ...rest } =
    useGenericMutateQuery({
      fallbackErrorMessage: 'Unable to update collection.',
      mutationFn: updateCollectionsToCustomFieldsLinksServerFn,
      mutationKey: [reactMutationKeys.collectionsToCustomFields.update],
      ...props,
      onSuccess: async (...args) => {
        await invalidateGetNavMenuCollections();
        await invalidateGetPaginatedCollections();

        await props?.onSuccess?.(...args);
      },
    });

  return { ...rest, onUpdateCollectionsToCustomFieldsLinks };
};
