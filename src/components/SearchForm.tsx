import type { FormEvent } from 'react';
import { useDebouncedSearch } from '../hooks/useDebouncedSearch';
import styles from './SearchForm.module.css';

export function SearchForm() {
  const { value, setValue, applyNow } = useDebouncedSearch();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyNow();
  }

  return (
    <search>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          type="search"
          name="search"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
          }}
          aria-label="Search characters"
          placeholder="Search by name"
        />
        <button className={styles.button} type="submit">
          Search
        </button>
      </form>
    </search>
  );
}
