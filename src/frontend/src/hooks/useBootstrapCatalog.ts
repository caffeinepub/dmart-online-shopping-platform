import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';

const MAX_BOOTSTRAP_ATTEMPTS = 3;
const RETRY_DELAY_MS = 2000;

/**
 * Hook that automatically bootstraps the catalog with seed data on first load.
 * Runs once when actor is available (works for anonymous users).
 * Backend bootstrapCatalog() is idempotent and public.
 * Now includes retry capability for transient failures.
 */
export function useBootstrapCatalog() {
  const { actor, isFetching: actorFetching } = useActor();
  const queryClient = useQueryClient();
  const [isBootstrapping, setIsBootstrapping] = useState(false);
  const [bootstrapComplete, setBootstrapComplete] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!actor || actorFetching || isBootstrapping || bootstrapComplete) {
      return;
    }

    if (attempts >= MAX_BOOTSTRAP_ATTEMPTS) {
      setBootstrapComplete(true);
      return;
    }

    const bootstrap = async () => {
      setIsBootstrapping(true);
      setBootstrapError(null);
      setAttempts((prev) => prev + 1);

      try {
        await actor.bootstrapCatalog();
        setBootstrapComplete(true);
        
        // Invalidate and refetch products and categories so browsing pages can load seeded data
        await queryClient.invalidateQueries({ queryKey: ['products'] });
        await queryClient.invalidateQueries({ queryKey: ['categories'] });
      } catch (error: any) {
        console.error(`Bootstrap catalog error (attempt ${attempts + 1}):`, error);
        setBootstrapError(error?.message || 'Failed to bootstrap catalog');
        
        // If we haven't hit max attempts, retry after delay
        if (attempts + 1 < MAX_BOOTSTRAP_ATTEMPTS) {
          setTimeout(() => {
            setIsBootstrapping(false);
          }, RETRY_DELAY_MS);
        } else {
          setBootstrapComplete(true);
          setIsBootstrapping(false);
        }
      } finally {
        if (attempts + 1 >= MAX_BOOTSTRAP_ATTEMPTS) {
          setIsBootstrapping(false);
        }
      }
    };

    bootstrap();
  }, [actor, actorFetching, isBootstrapping, bootstrapComplete, attempts, queryClient]);

  const manualRetry = async () => {
    if (!actor || isBootstrapping) return false;

    setIsBootstrapping(true);
    setBootstrapError(null);

    try {
      await actor.bootstrapCatalog();
      setBootstrapComplete(true);
      
      await queryClient.invalidateQueries({ queryKey: ['products'] });
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      
      return true;
    } catch (error: any) {
      console.error('Manual bootstrap retry error:', error);
      setBootstrapError(error?.message || 'Failed to bootstrap catalog');
      return false;
    } finally {
      setIsBootstrapping(false);
    }
  };

  return {
    isBootstrapping,
    bootstrapComplete,
    bootstrapError,
    manualRetry,
  };
}
