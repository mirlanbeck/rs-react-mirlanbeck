import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather, geocodeCity } from '../api/openMeteo';
import type { Weather } from '../types';
import { useCurrentWeather } from './useCurrentWeather';

vi.mock('../api/openMeteo');

const parisPlace = { name: 'Paris', latitude: 48.85, longitude: 2.35 };
const weather: Weather = { tempC: 5, code: 0, fetchedAt: 0 };

function pendingUntilAborted(_city: string, signal: AbortSignal) {
  return new Promise<never>((_resolve, reject) => {
    signal.addEventListener('abort', () => {
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useCurrentWeather — search lifecycle', () => {
  it('is loading in the same render the search starts', () => {
    vi.mocked(geocodeCity).mockImplementation(pendingUntilAborted);
    const { result } = renderHook(() => useCurrentWeather());

    act(() => {
      result.current.search('Paris', 'metric');
    });

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('returns the result when both requests succeed', async () => {
    vi.mocked(geocodeCity).mockResolvedValue(parisPlace);
    vi.mocked(fetchCurrentWeather).mockResolvedValue(weather);
    const { result } = renderHook(() => useCurrentWeather());

    act(() => {
      result.current.search('Paris', 'metric');
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'success',
        result: { ...parisPlace, units: 'metric', weather },
      });
    });
  });

  it('returns a readable error when the city is not found', async () => {
    vi.mocked(geocodeCity).mockRejectedValue(new Error('City not found'));
    const { result } = renderHook(() => useCurrentWeather());

    act(() => {
      result.current.search('Xyzzy', 'metric');
    });

    await waitFor(() => {
      expect(result.current.state).toEqual({
        status: 'error',
        error: 'City not found',
      });
    });
  });
});

describe('useCurrentWeather — cancellation', () => {
  it('keeps the new search loading when the previous one is aborted', async () => {
    vi.mocked(geocodeCity).mockImplementation(pendingUntilAborted);
    const { result } = renderHook(() => useCurrentWeather());

    act(() => {
      result.current.search('Oslo', 'metric');
    });
    act(() => {
      result.current.search('Paris', 'metric');
    });
    await act(async () => {});

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('aborts the in-flight request on unmount', () => {
    vi.mocked(geocodeCity).mockImplementation(pendingUntilAborted);
    const { result, unmount } = renderHook(() => useCurrentWeather());

    act(() => {
      result.current.search('Oslo', 'metric');
    });
    const signal = vi.mocked(geocodeCity).mock.calls[0]?.[1];
    unmount();

    expect(signal?.aborted).toBe(true);
  });
});
