import { describe, expect, it } from 'vitest';

import type { SavedLocation, Weather } from '../types';
import { type NewLocation, savedLocationsReducer } from './savedLocationsReducer';

const weather: Weather = { tempC: 5, code: 0, fetchedAt: 0 };
const newWeather: Weather = { tempC: 7, code: 3, fetchedAt: 1000 };

const paris: NewLocation = {
  id: 'paris',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
};

function savedParis(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return { ...paris, weather, status: 'success', ...overrides };
}

describe('savedLocationsReducer — added', () => {
  it('adds a location with weather as success', () => {
    const next = savedLocationsReducer([], {
      type: 'added',
      location: { ...paris, weather },
    });

    expect(next).toEqual([{ ...paris, weather, status: 'success' }]);
  });

  it('adds a location without weather as idle', () => {
    const next = savedLocationsReducer([], {
      type: 'added',
      location: paris,
    });

    expect(next).toEqual([{ ...paris, status: 'idle' }]);
  });

  it('ignores a duplicate with the same coordinates and units', () => {
    const state = [savedParis()];

    const next = savedLocationsReducer(state, {
      type: 'added',
      location: { ...paris, id: 'paris-2' },
    });

    expect(next).toBe(state);
  });

  it('keeps the same place in other units as a separate location', () => {
    const next = savedLocationsReducer([savedParis()], {
      type: 'added',
      location: { ...paris, id: 'paris-f', units: 'imperial' },
    });

    expect(next).toHaveLength(2);
  });
});

describe('savedLocationsReducer — removed', () => {
  it('removes a location by id without mutating the old state', () => {
    const state = [savedParis()];

    const next = savedLocationsReducer(state, {
      type: 'removed',
      id: 'paris',
    });

    expect(next).toEqual([]);
    expect(state).toHaveLength(1);
  });
});

describe('savedLocationsReducer — refetch started', () => {
  it('moves the location to loading and clears an old error', () => {
    const state = [savedParis({ status: 'error', error: 'Network error' })];

    const next = savedLocationsReducer(state, {
      type: 'refetchStarted',
      id: 'paris',
    });

    expect(next[0]).toMatchObject({ status: 'loading', error: undefined });
  });

  it('ignores a second start while the location is already loading', () => {
    const state = [savedParis({ status: 'loading' })];

    expect(
      savedLocationsReducer(state, {
        type: 'refetchStarted',
        id: 'paris',
      }),
    ).toBe(state);
  });

  it('ignores an unknown id', () => {
    const state = [savedParis()];

    expect(
      savedLocationsReducer(state, {
        type: 'refetchStarted',
        id: 'oslo',
      }),
    ).toBe(state);
  });
});

describe('savedLocationsReducer — refetch finished', () => {
  it('stores the new weather when the refetch succeeds', () => {
    const state = [savedParis({ status: 'loading' })];

    const next = savedLocationsReducer(state, {
      type: 'refetchSucceeded',
      id: 'paris',
      weather: newWeather,
    });

    expect(next[0]).toMatchObject({
      status: 'success',
      weather: newWeather,
    });
  });

  it('keeps the old weather and stores the error when the refetch fails', () => {
    const state = [savedParis({ status: 'loading' })];

    const next = savedLocationsReducer(state, {
      type: 'refetchFailed',
      id: 'paris',
      error: 'Network error',
    });

    expect(next[0]).toMatchObject({
      status: 'error',
      error: 'Network error',
      weather,
    });
  });
});

describe('savedLocationsReducer — stale results', () => {
  it('ignores a late result for a location that is not loading', () => {
    const state = [savedParis()];

    const next = savedLocationsReducer(state, {
      type: 'refetchSucceeded',
      id: 'paris',
      weather: newWeather,
    });

    expect(next[0]?.weather).toEqual(weather);
  });

  it('ignores a result for a location that was removed', () => {
    const next = savedLocationsReducer([], {
      type: 'refetchFailed',
      id: 'paris',
      error: 'Network error',
    });

    expect(next).toEqual([]);
  });
});
