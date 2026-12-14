import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather, geocodeCity } from './openMeteo';

const fetchMock = vi.fn<typeof fetch>();
const signal = new AbortController().signal;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe('geocodeCity', () => {
  it('returns the first matching place', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        results: [{ name: 'Bishkek', latitude: 42.87, longitude: 74.59 }],
      }),
    );

    await expect(geocodeCity('Bishkek', signal)).resolves.toEqual({
      name: 'Bishkek',
      latitude: 42.87,
      longitude: 74.59,
    });
  });

  it('throws a readable error when the city is not found', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ generationtime_ms: 0.4 }));

    await expect(geocodeCity('Xyzzy', signal)).rejects.toThrow(/not found/u);
  });

  it('throws a readable error when the service responds with an error status', async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 500));

    await expect(geocodeCity('Bishkek', signal)).rejects.toThrow(/unavailable \(500\)/u);
  });

  it('throws a readable error when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(geocodeCity('Bishkek', signal)).rejects.toThrow(/network error/iu);
  });
});

describe('fetchCurrentWeather', () => {
  it('requests Fahrenheit for imperial units and maps the response', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    fetchMock.mockResolvedValue(
      jsonResponse({
        current: { temperature_2m: 41.2, weather_code: 3 },
      }),
    );

    await expect(fetchCurrentWeather(42.87, 74.59, 'imperial', signal)).resolves.toEqual({
      tempC: 41.2,
      code: 3,
      fetchedAt: 1000,
    });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('temperature_unit=fahrenheit');
  });

  it('throws when the response has an unexpected shape', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ current: {} }));

    await expect(fetchCurrentWeather(42.87, 74.59, 'metric', signal)).rejects.toThrow(
      /unexpected response/iu,
    );
  });

  it('throws a readable error that keeps the original as its cause', async () => {
    const networkError = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(networkError);

    await expect(geocodeCity('Bishkek', signal)).rejects.toMatchObject({
      message: expect.stringMatching(/network error/iu),
      cause: networkError,
    });
  });
});
