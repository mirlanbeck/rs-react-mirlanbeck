const API_URL = 'https://rickandmortyapi.com/api/character';

export interface Character {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  gender: string;
  image: string;
  origin: { name: string };
  location: { name: string };
}

export interface CharactersResponse {
  info: {
    count: number;
    pages: number;
    next: string | null;
    prev: string | null;
  };
  results: Character[];
}

/**
 * Loads one page of characters.
 * Returns `null` when the API answers 404: the page is out of range or nothing matches the search.
 */
export async function fetchCharacters(
  page: number,
  search: string,
  signal?: AbortSignal,
): Promise<CharactersResponse | null> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`${API_URL}?${params.toString()}`, { signal });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return (await response.json()) as CharactersResponse;
}

/** Loads one character. Returns `null` when the API answers 404 (no character with this id). */
export async function fetchCharacter(id: number, signal?: AbortSignal): Promise<Character | null> {
  const response = await fetch(`${API_URL}/${id}`, { signal });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return (await response.json()) as Character;
}
