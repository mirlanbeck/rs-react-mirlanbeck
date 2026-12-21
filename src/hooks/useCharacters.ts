import { fetchCharacters, type CharactersResponse } from '../api/characters';
import { useFetch, type FetchResult } from './useFetch';

export function useCharacters(
  page: number,
  search: string,
): FetchResult<CharactersResponse | null> {
  return useFetch(`${page}|${search}`, (signal) => fetchCharacters(page, search, signal));
}
