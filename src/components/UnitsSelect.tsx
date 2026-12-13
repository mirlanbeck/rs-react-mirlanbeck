import { type ChangeEvent, useId } from 'react';
import type { Units } from '../types';

type UnitsSelectProps = {
  value: Units;
  onChange: (units: Units) => void;
};

export default function UnitsSelect({ onChange, value }: UnitsSelectProps) {
  const searchId = useId();
  const searchUnitsId = `${searchId}-units`;

  function handleUnitsChange(event: ChangeEvent<HTMLSelectElement>) {
    const newValue = event.target.value;
    if (newValue === 'metric' || newValue === 'imperial') {
      onChange(newValue);
    }
  }

  return (
    <>
      <label htmlFor={searchUnitsId}>Units</label>
      <select id={searchUnitsId} value={value} onChange={handleUnitsChange}>
        <option value="metric">Metric</option>
        <option value="imperial">Imperial</option>
      </select>
    </>
  );
}
