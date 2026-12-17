import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather } from '../api/openMeteo';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation, Weather } from '../types';
import { useRefetchLocation } from './useRefetchLocation';

vi.mock('../api/openMeteo');

const weather: Weather = { tempC: 7, code: 3, fetchedAt: 1000 };

function location(status: SavedLocation['status']): SavedLocation {
  return {
    id: 'paris',
    name: 'Paris',
    latitude: 48.85,
    longitude: 2.35,
    units: 'imperial',
    status,
  };
}

function pendingUntilAborted(...args: Parameters<typeof fetchCurrentWeather>) {
  const signal = args[3];
  return new Promise<never>((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useRefetchLocation — when to fetch', () => {
  it('does not fetch while the location is not loading', () => {
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();

    renderHook(() => useRefetchLocation(location('success'), dispatch));

    expect(fetchCurrentWeather).not.toHaveBeenCalled();
  });

  it('fetches with the saved coordinates and units', () => {
    vi.mocked(fetchCurrentWeather).mockImplementation(pendingUntilAborted);

    renderHook(() => useRefetchLocation(location('loading'), vi.fn()));

    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      48.85,
      2.35,
      'imperial',
      expect.any(AbortSignal),
    );
  });
});

describe('useRefetchLocation — results', () => {
  it('dispatches refetchSucceeded with the new weather', async () => {
    vi.mocked(fetchCurrentWeather).mockResolvedValue(weather);
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();

    renderHook(() => useRefetchLocation(location('loading'), dispatch));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'refetchSucceeded',
        id: 'paris',
        weather,
      });
    });
  });

  it('dispatches refetchFailed with a readable message', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValue(new Error('Network error'));
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();

    renderHook(() => useRefetchLocation(location('loading'), dispatch));

    await waitFor(() => {
      expect(dispatch).toHaveBeenCalledWith({
        type: 'refetchFailed',
        id: 'paris',
        error: 'Network error',
      });
    });
  });

  it('aborts the request and dispatches nothing after unmount', async () => {
    vi.mocked(fetchCurrentWeather).mockImplementation(pendingUntilAborted);
    const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
    const { unmount } = renderHook(() => useRefetchLocation(location('loading'), dispatch));
    const signal = vi.mocked(fetchCurrentWeather).mock.calls[0]?.[3];

    unmount();
    await Promise.resolve();

    expect(signal?.aborted).toBe(true);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
