import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { useGetCatalogStatus } from './queries/useCatalogStatus';

const MAX_RECOVERY_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

/**
 * Hook that detects transient product/category load failures and automatically
 * attempts recovery by checking catalog status, bootstrapping if needed, and refetching queries.
 * Designed for anonymous browsing - no sign-in required.
 */
export function useCatalogRecovery() {
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();
  const catalogStatusQuery = useGetCatalogStatus();
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryAttempts, setRecoveryAttempts] = useState(0);
  const [lastRecoveryTime, setLastRecoveryTime] = useState<number>(0);

  const attemptRecovery = useCallback(async (): Promise<boolean> => {
    if (!actor || actorFetching || isRecovering) {
      return false;
    }

    // Prevent rapid retry loops
    const now = Date.now();
    if (now - lastRecoveryTime < RETRY_DELAY_MS) {
      return false;
    }

    if (recoveryAttempts >= MAX_RECOVERY_ATTEMPTS) {
      console.warn('Max catalog recovery attempts reached');
      return false;
    }

    setIsRecovering(true);
    setLastRecoveryTime(now);
    setRecoveryAttempts((prev) => prev + 1);

    try {
      // Step 1: Check catalog status
      let catalogStatus = catalogStatusQuery.data;
      
      // If status not available, refetch it
      if (!catalogStatus) {
        const statusResult = await catalogStatusQuery.refetch();
        catalogStatus = statusResult.data;
      }

      // Step 2: Bootstrap only if catalog is empty
      if (catalogStatus && (!catalogStatus.hasCategories || !catalogStatus.hasProducts)) {
        await actor.bootstrapCatalog();
      }

      // Step 3: Invalidate and refetch both categories and products
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      await queryClient.invalidateQueries({ queryKey: ['catalogStatus'] });

      // Step 4: Wait a moment for queries to refetch
      await new Promise((resolve) => setTimeout(resolve, 500));

      setIsRecovering(false);
      return true;
    } catch (error: any) {
      console.error('Catalog recovery failed:', error);
      setIsRecovering(false);
      return false;
    }
  }, [actor, actorFetching, isRecovering, lastRecoveryTime, recoveryAttempts, catalogStatusQuery, queryClient]);

  const resetRecovery = useCallback(() => {
    setRecoveryAttempts(0);
    setLastRecoveryTime(0);
  }, []);

  const manualRetry = useCallback(async (): Promise<boolean> => {
    // Reset attempts for manual retry
    setRecoveryAttempts(0);
    return attemptRecovery();
  }, [attemptRecovery]);

  return {
    isRecovering,
    attemptRecovery,
    manualRetry,
    resetRecovery,
    canRetry: recoveryAttempts < MAX_RECOVERY_ATTEMPTS,
  };
}
