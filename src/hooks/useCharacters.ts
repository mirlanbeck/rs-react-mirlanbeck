import { useEffect, useState } from 'react';
import { fetchCharacters, type CharactersResponse } from '../api/characters';

interface LoadedResult {
  key: string;
  data: CharactersResponse | null;
  error: string | null;
}

export interface UseCharactersResult {
  isLoading: boolean;
  data: CharactersResponse | null;
  error: string | null;
}

export function useCharacters(page: number, search: string): UseCharactersResult {
  const key = `${page}|${search}`;
  const [result, setResult] = useState<LoadedResult | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCharacters(page, search, controller.signal)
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

    // Cleanup: cancel the old request when page/search changes or the component unmounts.
    return () => {
      controller.abort();
    };
  }, [key, page, search]);

  // The saved result belongs to another page/search, so the current one is still loading.
  if (result?.key !== key) {
    return { isLoading: true, data: null, error: null };
  }
  return { isLoading: false, data: result.data, error: result.error };
}
