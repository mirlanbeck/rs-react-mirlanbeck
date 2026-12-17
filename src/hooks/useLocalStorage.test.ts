import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useLocalStorage } from './useLocalStorage';

const KEY = 'test.key';

function parseStrings(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [];
}

function renderStorage() {
  return renderHook(() => useLocalStorage(KEY, ['default'], parseStrings));
}

afterEach(() => {
  localStorage.clear();
});

describe('useLocalStorage — reading', () => {
  it('returns the initial value when nothing is stored', () => {
    const { result } = renderStorage();

    expect(result.current[0]).toEqual(['default']);
  });

  it('returns the stored value after passing it through the parser', () => {
    localStorage.setItem(KEY, JSON.stringify(['saved', 42]));

    const { result } = renderStorage();

    expect(result.current[0]).toEqual(['saved']);
  });

  it('falls back to the initial value when the stored JSON is broken', () => {
    localStorage.setItem(KEY, '{not json');

    const { result } = renderStorage();

    expect(result.current[0]).toEqual(['default']);
  });
});

describe('useLocalStorage — writing', () => {
  it('saves a new value to localStorage', () => {
    const { result } = renderStorage();

    act(() => {
      result.current[1](['updated']);
    });

    expect(result.current[0]).toEqual(['updated']);
    expect(localStorage.getItem(KEY)).toBe(JSON.stringify(['updated']));
  });

  it('restores the saved value after a remount', () => {
    const first = renderStorage();
    act(() => {
      first.result.current[1](['updated']);
    });
    first.unmount();

    const { result } = renderStorage();

    expect(result.current[0]).toEqual(['updated']);
  });
});
