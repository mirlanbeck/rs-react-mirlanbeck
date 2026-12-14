import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather, geocodeCity } from './api/openMeteo';
import { App } from './App';

vi.mock('./api/openMeteo');

const parisPlace = { name: 'Paris', latitude: 48.85, longitude: 2.35 };

async function searchFor(city: string) {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByLabelText('Enter city'), city);
  await user.click(screen.getByRole('button', { name: 'Search' }));
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('App — layout', () => {
  it('renders the starting heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
  });
});

describe('App — searching for a city', () => {
  it('shows a loading status while the weather is being fetched', async () => {
    vi.mocked(geocodeCity).mockReturnValue(new Promise(() => {}));

    await searchFor('Paris');

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('shows the weather card when the search succeeds', async () => {
    vi.mocked(geocodeCity).mockResolvedValue(parisPlace);
    vi.mocked(fetchCurrentWeather).mockResolvedValue({
      tempC: 5,
      code: 0,
      fetchedAt: 0,
    });

    await searchFor('Paris');

    expect(await screen.findByRole('article', { name: 'Paris' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('shows a readable error when the city is not found', async () => {
    vi.mocked(geocodeCity).mockRejectedValue(new Error('City not found'));

    await searchFor('Xyzzy');

    expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
  });
});
