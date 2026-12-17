import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchCurrentWeather } from '../api/openMeteo';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import SavedLocations from './SavedLocations';

vi.mock('../api/openMeteo');

const paris: SavedLocation = {
  id: 'paris',
  name: 'Paris',
  latitude: 48.85,
  longitude: 2.35,
  units: 'metric',
  weather: { tempC: 5, code: 0, fetchedAt: 0 },
  status: 'success',
};

function renderSavedLocations(locations: SavedLocation[]) {
  const user = userEvent.setup();
  const dispatch = vi.fn<(action: SavedLocationsAction) => void>();
  render(<SavedLocations locations={locations} dispatch={dispatch} />);
  return { user, dispatch };
}

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
});

describe('SavedLocations — what the user sees', () => {
  it('shows a hint when the list is empty', () => {
    renderSavedLocations([]);

    expect(screen.getByText(/no saved locations yet/iu)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows each saved location as a card with a level 3 heading', () => {
    renderSavedLocations([paris, { ...paris, id: 'oslo', name: 'Oslo' }]);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Paris', level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Oslo' })).toBeInTheDocument();
  });

  it('shows only the name when there is no weather yet', () => {
    renderSavedLocations([{ ...paris, weather: undefined, status: 'idle' }]);

    expect(screen.getByRole('heading', { name: 'Paris', level: 3 })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('shows the refetch error', () => {
    renderSavedLocations([{ ...paris, status: 'error', error: 'Network error' }]);

    expect(screen.getByRole('alert')).toHaveTextContent('Network error');
  });
});

describe('SavedLocations — actions', () => {
  it('asks to remove the location when Remove is pressed', async () => {
    const { user, dispatch } = renderSavedLocations([paris]);

    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'paris' });
  });

  it('asks to refetch the location when Refetch is pressed', async () => {
    const { user, dispatch } = renderSavedLocations([paris]);

    await user.click(screen.getByRole('button', { name: 'Refetch Paris' }));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'refetchStarted',
      id: 'paris',
    });
  });

  it('shows an updating status and disables Refetch while loading', () => {
    vi.mocked(fetchCurrentWeather).mockReturnValue(new Promise(() => {}));

    renderSavedLocations([{ ...paris, status: 'loading' }]);

    expect(screen.getByRole('status')).toHaveTextContent('Updating…');
    expect(screen.getByRole('button', { name: 'Refetch Paris' })).toBeDisabled();
  });
});

describe('SavedLocations — a location that fails to render', () => {
  it('shows a fallback for that location only and keeps the others', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      ...paris,
      weather: { tempC: 5, code: 0, fetchedAt: Number.NaN },
    };

    renderSavedLocations([broken, { ...paris, id: 'oslo', name: 'Oslo' }]);

    expect(screen.getByRole('alert')).toHaveTextContent('Paris could not be shown.');
    expect(screen.getByRole('article', { name: 'Oslo' })).toBeInTheDocument();
  });

  it('lets the user remove the broken location', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const broken = {
      ...paris,
      weather: { tempC: 5, code: 0, fetchedAt: Number.NaN },
    };
    const { user, dispatch } = renderSavedLocations([broken]);

    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));

    expect(dispatch).toHaveBeenCalledWith({ type: 'removed', id: 'paris' });
  });
});
