import { createContext } from 'react';

export type Theme = 'light' | 'dark';

export type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

// `null` = "no provider above". useTheme turns that into a clear error.
export const ThemeContext = createContext<ThemeContextValue | null>(null);
