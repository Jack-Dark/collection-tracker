import { createFileRoute } from '@tanstack/react-router';

import { getCollectionDetailsByIdQueryOptions } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.react-query';
import { collectionDetailsSearchQueriesSchema } from '#/api/routes/collections/get-collection-details-by-id/get-collection-details-by-id.schema';
import { createMetaTags } from '#/create-meta-tags';
import { CollectionDetailsPage } from '#/pages/CollectionDetailsPage';

export const Route = createFileRoute('/_protected/collections/$id')({
  component: CollectionDetailsPage,
  validateSearch: collectionDetailsSearchQueriesSchema,
  loaderDeps: ({ search }) => {
    return search;
  },
  loader: async ({ context, deps: searchQueries, params: pathParams }) => {
    const queryOptions = getCollectionDetailsByIdQueryOptions({
      collectionId: Number(pathParams.id),
      params: searchQueries,
    });

    const data = await context.queryClient.query(queryOptions);

    return {
      collectionName: data?.collection?.name,
      totalRecords: data?.pagination?.totalRecords || 0,
    };
  },
  head: ({ loaderData }) => {
    return {
      meta: createMetaTags({
        title: `${loaderData ? `${loaderData.collectionName} (${loaderData.totalRecords.toLocaleString()})` : 'Collection Details'}: Collection Tracker`,
      }),
    };
  },
});
