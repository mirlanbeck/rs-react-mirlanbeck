import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import { useCurrentWeather } from './hooks/useCurrentWeather';

export function App() {
  const { state, search } = useCurrentWeather();

  return (
    <main>
      <h1>Weather Dashboard — start here</h1>
      <SearchBar onSearch={search} />
      <section aria-label="Search result">
        <output>{state.status === 'loading' ? 'Loading…' : ''}</output>
        {state.status === 'error' && <p role="alert">{state.error}</p>}
        {state.status === 'success' && (
          <WeatherCard
            name={state.result.name}
            units={state.result.units}
            weather={state.result.weather}
          />
        )}
      </section>
    </main>
  );
}
