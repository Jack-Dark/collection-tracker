import { getRouteApi } from '@tanstack/react-router';

export const useCollectionDetailsRouteData = () => {
  const { useParams, useSearch } = getRouteApi('/_protected/collections/$id');

  const searchQueries = useSearch();
  const routeParams = useParams();

  const collectionId = Number(routeParams.id);

  return { collectionId, searchQueries };
};
