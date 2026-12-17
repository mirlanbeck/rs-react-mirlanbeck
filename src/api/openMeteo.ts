import type { Units, Weather } from '../types';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export type GeoResult = {
  name: string;
  latitude: number;
  longitude: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function fetchJson(url: URL, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error: unknown) {
    if (signal.aborted) throw error;
    throw new Error('Network error. Check your connection and try again.', {
      cause: error,
    });
  }

  if (!response.ok) {
    throw new Error(`Weather service is unavailable (${response.status}). Please try again later.`);
  }

  return response.json();
}

function parseGeoResult(data: unknown): GeoResult | null {
  if (!isRecord(data) || !Array.isArray(data.results)) return null;

  const first: unknown = data.results[0];
  if (!isRecord(first)) return null;

  const { name, latitude, longitude } = first;
  if (typeof name !== 'string' || typeof latitude !== 'number' || typeof longitude !== 'number') {
    return null;
  }

  return { name, latitude, longitude };
}

function parseCurrentWeather(data: unknown): Omit<Weather, 'fetchedAt'> | null {
  if (!isRecord(data) || !isRecord(data.current)) return null;

  const { temperature_2m: tempC, weather_code: code } = data.current;
  if (typeof tempC !== 'number' || typeof code !== 'number') return null;

  return { tempC, code };
}

export async function geocodeCity(city: string, signal: AbortSignal): Promise<GeoResult> {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  }).toString();

  const place = parseGeoResult(await fetchJson(url, signal));
  if (place === null) {
    throw new Error(`City "${city}" not found. Check the spelling and try again.`);
  }

  return place;
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<Weather> {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
  }).toString();

  const current = parseCurrentWeather(await fetchJson(url, signal));
  if (current === null) {
    throw new Error('Unexpected response from the weather service.');
  }

  return { ...current, fetchedAt: Date.now() };
}
