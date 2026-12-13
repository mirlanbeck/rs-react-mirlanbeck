import { useId } from 'react';

type CityInputProps = {
  value: string;
  error: string;
  onChange: (city: string) => void;
};

export default function CityInput({ onChange, value, error }: CityInputProps) {
  const baseId = useId();
  const cityId = `${baseId}-city`;
  const errorId = `${baseId}-error`;

  return (
    <>
      <label htmlFor={cityId}>Enter city</label>
      <input
        id={cityId}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} role="alert">
          {error}
        </p>
      )}
    </>
  );
}
