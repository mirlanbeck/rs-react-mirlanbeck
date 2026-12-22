import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { parseSearch } from '../utils/pagination';

export const SEARCH_DEBOUNCE_MS = 400;

/** A new search always starts from page 1 and goes to the list `/`, which also closes open details. */
function buildSearchTarget(value: string) {
  const next = new URLSearchParams({ page: '1' });
  if (value) {
    next.set('search', value);
  }
  return { pathname: '/', search: `?${next.toString()}` };
}

/** Search field state that is written to the URL `?search=` after a pause in typing, or right away on submit. */
export function useDebouncedSearch() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  // Trimmed (parseSearch): a link like ?search=%20rick must not trigger a search and a page reset by itself.
  const urlSearch = parseSearch(searchParams);

  // What the user is typing right now. It can differ from the URL during the debounce delay.
  const [value, setValue] = useState(urlSearch);

  // The URL changed from outside (browser Back, "Clear search" link): show the new value in the field.
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setValue(urlSearch);
  }

  const trimmed = value.trim();
  // The first search (no search in the URL yet) is a push, so Back returns to the list without a search.
  // Later edits ("rick" -> "ricky") replace that entry: no history entry per letter.
  const shouldReplace = urlSearch !== '';

  useEffect(() => {
    if (trimmed === urlSearch) {
      return;
    }
    const timerId = setTimeout(() => {
      void navigate(buildSearchTarget(trimmed), {
        replace: shouldReplace,
      });
    }, SEARCH_DEBOUNCE_MS);

    // Cleanup: every new keystroke cancels the previous timer.
    return () => {
      clearTimeout(timerId);
    };
  }, [trimmed, urlSearch, shouldReplace, navigate]);

  /** Enter or the button: search right away, without waiting for the delay. */
  function applyNow() {
    if (trimmed !== urlSearch) {
      void navigate(buildSearchTarget(trimmed), {
        replace: shouldReplace,
      });
    }
  }

  return { value, setValue, applyNow };
}
