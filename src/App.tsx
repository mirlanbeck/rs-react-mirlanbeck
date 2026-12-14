import CrashTestButton from './components/CrashTestButton';
import ErrorBoundary from './components/ErrorBoundary';
import SavedLocations from './components/SavedLocations';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { type SearchResult, useCurrentWeather } from './hooks/useCurrentWeather';
import { useSavedLocations } from './hooks/useSavedLocations';

export function App() {
  const { state, search } = useCurrentWeather();
  const { locations, dispatch } = useSavedLocations();

  function saveResult(result: SearchResult): void {
    dispatch({
      type: 'added',
      location: { id: crypto.randomUUID(), ...result },
    });
  }

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={search} />
      <section aria-label="Search result">
        <output>{state.status === 'loading' ? 'Loading…' : ''}</output>
        {state.status === 'error' && <p role="alert">{state.error}</p>}
        {state.status === 'success' && (
          <>
            <WeatherCard
              name={state.result.name}
              units={state.result.units}
              weather={state.result.weather}
            />
            <button type="button" onClick={() => saveResult(state.result)}>
              Save to list
            </button>
          </>
        )}
      </section>
      <SavedLocations locations={locations} dispatch={dispatch} />
      <ErrorBoundary
        renderFallback={(reset) => (
          <p role="alert">
            Test error caught.{' '}
            <button type="button" onClick={reset}>
              Reset demo
            </button>
          </p>
        )}
      >
        <CrashTestButton />
      </ErrorBoundary>
    </main>
  );
}
