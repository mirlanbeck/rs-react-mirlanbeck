import { type Dispatch, useEffect } from 'react';

import { fetchCurrentWeather } from '../api/openMeteo';
import type { SavedLocationsAction } from '../state/savedLocationsReducer';
import type { SavedLocation } from '../types';
import { toErrorMessage } from '../utils/errorMessage';

export function useRefetchLocation(
  location: SavedLocation,
  dispatch: Dispatch<SavedLocationsAction>,
): void {
  const { id, latitude, longitude, units, status } = location;

  useEffect(() => {
    if (status !== 'loading') return;
    const controller = new AbortController();

    fetchCurrentWeather(latitude, longitude, units, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) dispatch({ type: 'refetchSucceeded', id, weather: result });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted)
          dispatch({
            type: 'refetchFailed',
            id,
            error: toErrorMessage(err),
          });
      });

    return () => controller.abort();
  }, [id, latitude, longitude, units, status, dispatch]);
}
