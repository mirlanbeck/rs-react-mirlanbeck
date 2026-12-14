import { useId } from 'react';

import type { Units, Weather } from '../types';
import { getWeatherDescription } from '../utils/weatherCodes';

type WeatherCardProps = {
  name: string;
  units: Units;
  weather: Weather;
};

const TEMPERATURE_LABELS: Record<Units, string> = {
  metric: '°C',
  imperial: '°F',
};

export default function WeatherCard({ name, units, weather }: WeatherCardProps) {
  const titleId = useId();
  const fetchedAt = new Date(weather.fetchedAt);

  return (
    <article aria-labelledby={titleId}>
      <h2 id={titleId}>{name}</h2>
      <p>
        {Math.round(weather.tempC)}
        {TEMPERATURE_LABELS[units]}
      </p>
      <p>{getWeatherDescription(weather.code)}</p>
      <p>
        Updated{' '}
        <time dateTime={fetchedAt.toISOString()}>
          {fetchedAt.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </p>
    </article>
  );
}
