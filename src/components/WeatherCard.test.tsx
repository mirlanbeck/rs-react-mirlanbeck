import type { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Weather } from '../types';
import WeatherCard from './WeatherCard';

const defaultWeather: Weather = {
  tempC: -3.7,
  code: 3,
  fetchedAt: Date.UTC(2026, 11, 14, 9, 42),
};

function renderWeatherCard(props: Partial<ComponentProps<typeof WeatherCard>> = {}) {
  return render(<WeatherCard name="Bishkek" units="metric" weather={defaultWeather} {...props} />);
}

describe('WeatherCard — location and temperature', () => {
  it('shows the location name as a heading', () => {
    renderWeatherCard();

    expect(screen.getByRole('heading', { name: 'Bishkek' })).toBeInTheDocument();
  });

  it('exposes the card as an article named after the location', () => {
    renderWeatherCard();

    expect(screen.getByRole('article', { name: 'Bishkek' })).toBeInTheDocument();
  });

  it('shows the rounded temperature in °C for metric units', () => {
    renderWeatherCard();

    expect(screen.getByText('-4°C')).toBeInTheDocument();
  });

  it('shows the temperature in °F for imperial units', () => {
    renderWeatherCard({
      units: 'imperial',
      weather: { ...defaultWeather, tempC: 28.4 },
    });

    expect(screen.getByText('28°F')).toBeInTheDocument();
  });
});

describe('WeatherCard — description and update time', () => {
  it('shows the description for a known weather code', () => {
    renderWeatherCard();

    expect(screen.getByText('Overcast')).toBeInTheDocument();
  });

  it('shows a fallback description for an unknown weather code', () => {
    renderWeatherCard({ weather: { ...defaultWeather, code: 999 } });

    expect(screen.getByText('Unknown weather')).toBeInTheDocument();
  });

  it('marks the update time with a machine-readable ISO date', () => {
    const { container } = renderWeatherCard();

    expect(screen.getByText(/^Updated/u)).toBeInTheDocument();
    expect(container.querySelector('time')).toHaveAttribute('dateTime', '2026-12-14T09:42:00.000Z');
  });
});
