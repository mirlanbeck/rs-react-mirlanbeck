import { useEffect, useEffectEvent, useState } from 'react';

interface LoadedResult<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export interface FetchResult<T> {
  isLoading: boolean;
  data: T | null;
  error: string | null;
}

/**
 * Loads data for `key` and keeps loading / error state.
 * A new `key` cancels the previous request (AbortController), so a slow old answer can't overwrite a new one.
 * `T` is inferred from what `load` returns, so callers never need `any`.
 */
export function useFetch<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
): FetchResult<T> {
  const [result, setResult] = useState<LoadedResult<T> | null>(null);

  // Always calls the latest `load` without making it an effect dependency (a new function every render).
  const runLoad = useEffectEvent((signal: AbortSignal) => load(signal));

  useEffect(() => {
    const controller = new AbortController();

    runLoad(controller.signal)
      .then((data) => {
        setResult({ key, data, error: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Unknown error';
        setResult({ key, data: null, error: message });
      });

    return () => {
      controller.abort();
    };
  }, [key]);

  // The saved result belongs to another key, so the current one is still loading.
  if (result?.key !== key) {
    return { isLoading: true, data: null, error: null };
  }
  return { isLoading: false, data: result.data, error: result.error };
}
