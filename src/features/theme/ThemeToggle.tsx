import { useTheme } from './useTheme';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'light' ? 'dark' : 'light';

  return (
    <button type="button" className="button button--ghost" onClick={toggleTheme}>
      Switch to {next} theme
    </button>
  );
}
