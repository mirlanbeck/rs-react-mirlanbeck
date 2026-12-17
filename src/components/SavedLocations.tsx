import { type Dispatch, useId } from 'react';

import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import ErrorBoundary from './ErrorBoundary';
import SavedLocationItem from './SavedLocationItem';

type SavedLocationsProps = {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
};

export default function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>Saved locations</h2>
      {locations.length === 0 ? (
        <p>No saved locations yet. Search for a city and press “Save to list”.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <ErrorBoundary
              key={location.id}
              renderFallback={() => (
                <li>
                  <p role="alert">{location.name} could not be shown.</p>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'removed',
                        id: location.id,
                      })
                    }
                  >
                    Remove {location.name}
                  </button>
                </li>
              )}
            >
              <SavedLocationItem location={location} dispatch={dispatch} />
            </ErrorBoundary>
          ))}
        </ul>
      )}
    </section>
  );
}
