import type { SavedLocation, Weather } from '../types';

export type NewLocation = Pick<
  SavedLocation,
  'id' | 'name' | 'latitude' | 'longitude' | 'units'
> & {
  weather?: Weather;
};

export type SavedLocationsAction =
  | { type: 'added'; location: NewLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetchStarted'; id: string }
  | { type: 'refetchSucceeded'; id: string; weather: Weather }
  | { type: 'refetchFailed'; id: string; error: string };

function updateById(
  state: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  return state.map((location) => (location.id === id ? update(location) : location));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added': {
      const { location } = action;
      const isDuplicate = state.some(
        (l) =>
          l.latitude === location.latitude &&
          l.longitude === location.longitude &&
          l.units === location.units,
      );
      if (isDuplicate) return state;
      return [...state, { ...location, status: location.weather ? 'success' : 'idle' }];
    }
    case 'removed':
      return state.filter((l) => l.id !== action.id);
    case 'refetchStarted': {
      const target = state.find((l) => l.id === action.id);
      if (!target || target.status === 'loading') return state;
      return updateById(state, action.id, (l) => ({
        ...l,
        status: 'loading',
        error: undefined,
      }));
    }
    case 'refetchSucceeded':
      return updateById(state, action.id, (l) =>
        l.status === 'loading'
          ? {
              ...l,
              status: 'success',
              weather: action.weather,
              error: undefined,
            }
          : l,
      );
    case 'refetchFailed':
      return updateById(state, action.id, (l) =>
        l.status === 'loading' ? { ...l, status: 'error', error: action.error } : l,
      );
  }
}
