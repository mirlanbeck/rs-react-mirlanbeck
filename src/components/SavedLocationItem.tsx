import type { Dispatch } from 'react';

import { useRefetchLocation } from '../hooks/useRefetchLocation';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import WeatherCard from './WeatherCard';

type SavedLocationItemProps = {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
};

export default function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, units, status, weather, error } = location;

  useRefetchLocation(location, dispatch);

  return (
    <li>
      {weather ? (
        <WeatherCard name={name} units={units} weather={weather} headingLevel={3} />
      ) : (
        <h3>{name}</h3>
      )}
      {status === 'loading' && <output>Updating…</output>}
      {status === 'error' && <p role="alert">{error}</p>}
      <button
        type="button"
        aria-label={`Refetch ${name}`}
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'refetchStarted', id })}
      >
        Refetch
      </button>
      <button
        type="button"
        aria-label={`Remove ${name}`}
        onClick={() => dispatch({ type: 'removed', id })}
      >
        Remove
      </button>
    </li>
  );
}
