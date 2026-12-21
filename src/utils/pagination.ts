/** Returns a positive whole page number, or `null` if the URL value is missing or invalid. */
export function parsePage(value: string | null): number | null {
  if (value === null || !/^\d+$/u.test(value)) {
    return null;
  }
  const page = Number(value);
  return page >= 1 ? page : null;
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
