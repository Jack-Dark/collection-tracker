import type { RouteComponent } from '@tanstack/react-router';

import { useForm } from '@tanstack/react-form';
import { useAppHotkeys, useHotkeys } from '@tanstack/react-hotkeys';
import { getRouteApi, useBlocker } from '@tanstack/react-router';
import { useLayoutEffect } from 'react';

import type { CreateCollectionItemsRequestArgsDef } from '#/api/routes/collection-items/create-collection-item/create-collection-item.types';
import type { OnUpdateCollectionItemsArgsDef } from '#/api/routes/collection-items/update-collection-item-by-id/update-collection-item-by-id.types';

import { getPaginationMetadataDefaults } from '#/api/pagination/pagination.constants';
import { useCreateCollectionItems } from '#/api/routes/collection-items/create-collection-item/create-collection-item.react-query';
import { useInvalidateGetCollectionItemsWithCustomFieldValue } from '#/api/routes/collection-items/get-collection-items-with-custom-field-value/get-collection-items-with-custom-field-value.react-query';
import { useUpdateCollectionItems } from '#/api/routes/collection-items/update-collection-item-by-id/update-collection-item-by-id.react-query';
import {
  useGetCollectionDetailsById,
  useInvalidateGetCollectionDetailsById,
} from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { useInvalidateGetCollectionStatsById } from '#/api/routes/collections/get-collection-stats-by-id/get-collection-stats-by-id.react-query';
import { useInvalidateGetFiltersForCollection } from '#/api/routes/collections/get-filters-for-collection/get-filters-for-collection.react-query';
import { useDeleteUnusedCustomFieldValues } from '#/api/routes/custom-field-values/delete-unused-custom-field-values/delete-unused-custom-field-values.react-query';
import { useInvalidateGetCustomFieldValuesByCustomFieldId } from '#/api/routes/custom-field-values/get-custom-field-values-by-collection-id/get-custom-field-values-by-collection-id.react-query';
import { useSpinner } from '#/components/FullPageLoadingSpinner/useSpinner';
import { useNotifications } from '#/components/Notifications/useNotifications';
import { PageWrapper } from '#/components/PageWrapper';

import {
  createOrUpdateCollectionItemsFormOptions,
  useLastAddedCustomFieldValues,
} from './CollectionDetailsPage.form';
import { CollectionDetailsTable } from './components/CollectionDetailsTable';
import { useCollectionDetailsRouteData } from './hooks/use-collection-details-route-data';
import { useEditingCollectionItemsRowIds } from './hooks/use-editing-collection-items-row-ids';

export const CollectionDetailsPage: RouteComponent = () => {
  const { data } = useHandleGetCollectionDetailsById();

  return (
    <PageWrapper
      title={`${data.collection?.name || '-'} (${data.pagination.totalRecords.toLocaleString() ?? 0})`}
      wideOnMobile
    >
      <CollectionDetailsTable />
    </PageWrapper>
  );
};

export const useCollectionDetailsForm = () => {
  const { collectionId } = useCollectionDetailsRouteData();

  const { onInterceptRequest } = useSpinner();
  const { notifyWarning } = useNotifications();

  const invalidateGetCollectionDetailsById =
    useInvalidateGetCollectionDetailsById();

  const invalidateGetCollectionStatsById =
    useInvalidateGetCollectionStatsById();

  const invalidateGetCollectionItemsWithCustomFieldValue =
    useInvalidateGetCollectionItemsWithCustomFieldValue();

  const invalidateGetFiltersForCollection =
    useInvalidateGetFiltersForCollection();

  const invalidateGetCustomFieldValuesByCustomFieldId =
    useInvalidateGetCustomFieldValuesByCustomFieldId();

  const { onCreateCollectionItem } = useCreateCollectionItems({
    onSuccess: (response) => {
      if (response?.warning) {
        notifyWarning(response.warning);
      }
    },
  });

  const { onUpdateCollectionItems } = useUpdateCollectionItems();

  const { onDeleteUnusedCustomFieldValues } =
    useDeleteUnusedCustomFieldValues();

  const { data, isSuccess } = useHandleGetCollectionDetailsById();

  const { getIsEditingRowId, isEditing, resetEditingRowIds } =
    useEditingCollectionItemsRowIds();

  const form = useForm({
    ...createOrUpdateCollectionItemsFormOptions,
    defaultValues: { collectionItems: data.items },
    onSubmit: async ({ value: { collectionItems } }) => {
      onInterceptRequest(async () => {
        const editedRecords = collectionItems.filter(({ id }) => {
          return getIsEditingRowId(String(id));
        });

        const isNewRecords = editedRecords.some(({ id }) => {
          return typeof id === 'string';
        });

        if (isNewRecords) {
          const newRecords = editedRecords.map((record) => {
            const { id: _id, ...cleanCollectionItem } = record;

            return cleanCollectionItem;
          });

          await onCreateCollectionItem(
            newRecords as CreateCollectionItemsRequestArgsDef[],
          );
        } else {
          await onUpdateCollectionItems(
            editedRecords as OnUpdateCollectionItemsArgsDef[],
          );
        }

        resetEditingRowIds();
        await onDeleteUnusedCustomFieldValues({ collectionId });
        await Promise.all([
          invalidateGetCollectionDetailsById({ id: collectionId }),
          invalidateGetCollectionStatsById({ id: collectionId }),
          invalidateGetCollectionItemsWithCustomFieldValue(),
          invalidateGetFiltersForCollection({ id: collectionId }),
          invalidateGetCustomFieldValuesByCustomFieldId(),
        ]);
      });
    },
  });

  const { updateLastAddedCustomFieldValues } = useLastAddedCustomFieldValues();

  useLayoutEffect(() => {
    if (isSuccess) {
      form.reset();

      updateLastAddedCustomFieldValues(data.lastAddedCustomFieldValues);
    }
  }, [data, isSuccess]);

  const appHotkeys = useAppHotkeys();

  useHotkeys([
    {
      callback: async () => {
        await form.handleSubmit();
      },
      hotkey: appHotkeys['app.save'],
      options: {
        enabled: isEditing && form.state.isDirty,
      },
    },
  ]);

  useBlocker({
    disabled: !isEditing,
    shouldBlockFn: () => {
      if (isEditing && form.state.isDirty) {
        const shouldLeave = confirm(
          'You will lose any unsaved changes. Are you sure you want to leave?',
        );

        return !shouldLeave;
      } else {
        return false;
      }
    },
  });

  return { form };
};

export const useHandleGetCollectionDetailsById = () => {
  const { useParams, useSearch } = getRouteApi('/_protected/collections/$id');

  const searchQueries = useSearch();
  const routeParams = useParams();

  const collectionId = Number(routeParams.id);

  const context = useGetCollectionDetailsById({
    placeholderData: {
      collection: {
        customFields: [],
        name: '-',
      },
      items: [],
      lastAddedCustomFieldValues: {},
      pagination: getPaginationMetadataDefaults(),
    },
    requestArgs: { collectionId, params: searchQueries },
  });
  const { toggleSpinner } = useSpinner();

  useLayoutEffect(() => {
    toggleSpinner(context.isFetching);
  }, [context.isFetching]);

  return context;
};
