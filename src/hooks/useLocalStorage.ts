import { useEffect, useState } from 'react';

function readStorage<T>(key: string, fallback: T, parse: (raw: unknown) => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const data: unknown = JSON.parse(raw);
    return parse(data);
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T, parse: (raw: unknown) => T) {
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue, parse));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value]);

  return [value, setValue] as const;
}
