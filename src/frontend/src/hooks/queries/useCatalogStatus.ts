import { useQuery } from '@tanstack/react-query';
import { useActor } from '../useActor';
import type { CatalogStatus } from '../../backend';

/**
 * React Query hook to check catalog status (whether categories and products exist).
 * Uses the backend isBootstrapped() query method.
 * Suitable for anonymous browsing with bounded retry/backoff.
 */
export function useGetCatalogStatus() {
  const { actor, isFetching } = useActor();

  return useQuery<CatalogStatus>({
    queryKey: ['catalogStatus'],
    queryFn: async () => {
      if (!actor) {
        return { hasCategories: false, hasProducts: false };
      }
      return actor.isBootstrapped();
    },
    enabled: !!actor && !isFetching,
    // Enable bounded retries with exponential backoff for transient failures
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 8000),
    // Cache for a short time to avoid excessive status checks
    staleTime: 5000,
  });
}
