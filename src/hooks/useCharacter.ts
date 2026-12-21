import { fetchCharacter, type Character } from '../api/characters';
import { useFetch, type FetchResult } from './useFetch';

export function useCharacter(id: number): FetchResult<Character | null> {
  return useFetch(String(id), (signal) => fetchCharacter(id, signal));
}
