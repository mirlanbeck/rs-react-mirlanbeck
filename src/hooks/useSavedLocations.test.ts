import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import type { SavedLocation, Weather } from '../types';
import { hydrate, parsePersisted, toPersisted, useSavedLocations } from './useSavedLocations';

const STORAGE_KEY = 'weather.savedLocations';
const weather: Weather = { tempC: 5, code: 0, fetchedAt: 0 };
const paris = {
  id: 'paris',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric' as const,
};

afterEach(() => {
  localStorage.clear();
});

describe('saving and restoring a location', () => {
  it('drops status and error before saving', () => {
    const location: SavedLocation = {
      ...paris,
      weather,
      status: 'error',
      error: 'Network error',
    };

    expect(toPersisted(location)).toEqual({ ...paris, weather });
  });

  it('restores a location with weather as success and without weather as idle', () => {
    expect(
      hydrate([
        { ...paris, weather },
        { ...paris, id: 'oslo' },
      ]),
    ).toEqual([
      { ...paris, weather, status: 'success' },
      { ...paris, id: 'oslo', status: 'idle' },
    ]);
  });
});

describe('parsePersisted — untrusted data from localStorage', () => {
  it('returns an empty list when the stored value is not an array', () => {
    expect(parsePersisted({ locations: [] })).toEqual([]);
  });

  it('skips items with a broken shape', () => {
    expect(parsePersisted([paris, { ...paris, units: 'kelvin' }, null, 'Paris'])).toEqual([paris]);
  });

  it('keeps the location but drops weather with a broken shape', () => {
    expect(parsePersisted([{ ...paris, weather: {} }])).toEqual([paris]);
  });

  it('drops weather with an invalid update time', () => {
    expect(parsePersisted([{ ...paris, weather: { ...weather, fetchedAt: null } }])).toEqual([
      paris,
    ]);
  });
});

describe('useSavedLocations — persistence', () => {
  it('saves an added location to localStorage without its status', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.dispatch({
        type: 'added',
        location: { ...paris, weather },
      });
    });

    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual([
      { ...paris, weather },
    ]);
  });

  it('loads a location with broken weather as idle so it can be refetched', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ ...paris, weather: {} }]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([{ ...paris, status: 'idle' }]);
  });
});
