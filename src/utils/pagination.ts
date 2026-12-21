/** Returns a positive whole number, or `null` if the URL value is missing or invalid. */
function parsePositiveInt(value: string | null | undefined): number | null {
  if (value === null || value === undefined || !/^\d+$/u.test(value)) {
    return null;
  }
  const number = Number(value);
  return number >= 1 ? number : null;
}

/** `?page=`: a positive whole number, or `null` (then the page redirects to `?page=1`). */
export function parsePage(value: string | null): number | null {
  return parsePositiveInt(value);
}

/** `/character/:id`: a positive whole number, or `null` (then the details panel shows "not found"). */
export function parseId(value: string | undefined): number | null {
  return parsePositiveInt(value);
}

/** Builds `?page=N` and keeps every other query param (for example `search`). */
export function getPageHref(searchParams: URLSearchParams, page: number): string {
  const next = new URLSearchParams(searchParams);
  next.set('page', String(page));
  return `?${next.toString()}`;
}

/** Reads `?search=` the same way everywhere: missing → '', surrounding spaces removed. */
export function parseSearch(searchParams: URLSearchParams): string {
  return (searchParams.get('search') ?? '').trim();
}
