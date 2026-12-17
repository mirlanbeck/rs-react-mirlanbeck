import { useEffect, useState } from 'react';

import { fetchCurrentWeather, geocodeCity } from '../api/openMeteo';
import type { Units, Weather } from '../types';

type SearchQuery = { city: string; units: Units };

export type SearchResult = {
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather: Weather;
};

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: SearchResult }
  | { status: 'error'; error: string };

type UseCurrentWeather = {
  state: SearchState;
  search: (city: string, units: Units) => void;
};

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Could not load weather. Please try again.';
}

export function useCurrentWeather(): UseCurrentWeather {
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [state, setState] = useState<SearchState>({ status: 'idle' });

  function search(city: string, units: Units): void {
    setQuery({ city, units });
    setState({ status: 'loading' });
  }

  useEffect(() => {
    if (query === null) return;

    const { city, units } = query;
    const controller = new AbortController();

    async function load(): Promise<void> {
      try {
        const place = await geocodeCity(city, controller.signal);
        const weather = await fetchCurrentWeather(
          place.latitude,
          place.longitude,
          units,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setState({
          status: 'success',
          result: { ...place, units, weather },
        });
      } catch (error: unknown) {
        if (controller.signal.aborted) return;
        setState({ status: 'error', error: toMessage(error) });
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [query]);

  return { state, search };
}
