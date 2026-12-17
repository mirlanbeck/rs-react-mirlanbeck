import { useState, type FormEvent } from 'react';

import type { Units } from '../types';
import CityInput from './CityInput';
import UnitsSelect from './UnitsSelect';

type SearchBarProps = {
  onSearch: (city: string, units: Units) => void;
};

export default function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedCity = city.trim();
    if (trimmedCity === '') {
      setError('Enter city name');
      return;
    }
    setError('');
    onSearch(trimmedCity, units);
  }

  function handleCityChange(newCity: string) {
    setCity(newCity);
    if (error) setError('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <CityInput value={city} error={error} onChange={handleCityChange} />

      <UnitsSelect value={units} onChange={setUnits} />
      <button type="submit">Search</button>
    </form>
  );
}
