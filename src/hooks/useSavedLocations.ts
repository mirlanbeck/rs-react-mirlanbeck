import { useEffect, useReducer } from 'react';

import { savedLocationsReducer } from '../state/savedLocationsReducer';
import type { SavedLocation, Weather } from '../types';
import { useLocalStorage } from './useLocalStorage';

const STORAGE_KEY = 'weather.savedLocations';

export type PersistedLocation = Omit<SavedLocation, 'status' | 'error'>;

export function toPersisted(l: SavedLocation): PersistedLocation {
  const { id, name, latitude, longitude, units, weather } = l;
  return { id, name, latitude, longitude, units, weather };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isWeather(value: unknown): value is Weather {
  return (
    isRecord(value) &&
    typeof value.tempC === 'number' &&
    typeof value.code === 'number' &&
    Number.isFinite(value.fetchedAt)
  );
}

function toPersistedLocation(value: unknown): PersistedLocation | null {
  if (!isRecord(value)) return null;
  const { id, name, latitude, longitude, units, weather } = value;
  if (
    typeof id !== 'string' ||
    typeof name !== 'string' ||
    typeof latitude !== 'number' ||
    typeof longitude !== 'number' ||
    (units !== 'metric' && units !== 'imperial')
  ) {
    return null;
  }
  const location: PersistedLocation = {
    id,
    name,
    latitude,
    longitude,
    units,
  };
  return isWeather(weather) ? { ...location, weather } : location;
}

export function parsePersisted(raw: unknown): PersistedLocation[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) => {
    const location = toPersistedLocation(item);
    return location ? [location] : [];
  });
}

export function hydrate(stored: PersistedLocation[]): SavedLocation[] {
  return stored.map((l) => ({
    ...l,
    status: l.weather ? 'success' : 'idle',
  }));
}

export function useSavedLocations() {
  const [stored, setStored] = useLocalStorage(STORAGE_KEY, [], parsePersisted);
  const [locations, dispatch] = useReducer(savedLocationsReducer, stored, hydrate);

  useEffect(() => {
    setStored(locations.map((location) => toPersisted(location)));
  }, [locations, setStored]);

  return { locations, dispatch };
}
