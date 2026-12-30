import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { THEME_STORAGE_KEY, ThemeProvider } from './ThemeProvider';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from './useTheme';

function ThemeName() {
  const { theme } = useTheme();
  return <p>Theme: {theme}</p>;
}

function renderWithTheme() {
  return render(
    <ThemeProvider>
      <ThemeName />
      <ThemeToggle />
    </ThemeProvider>,
  );
}

describe('ThemeProvider', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.restoreAllMocks();
  });

  it('starts with the light theme and sets it on <html>', () => {
    renderWithTheme();
    expect(screen.getByText('Theme: light')).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('switches to dark and back when the toggle is clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme();

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));
    expect(screen.getByText('Theme: dark')).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
  });

  it('restores the saved theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    renderWithTheme();
    expect(screen.getByText('Theme: dark')).toBeInTheDocument();
  });

  it('falls back to light when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    renderWithTheme();
    expect(screen.getByText('Theme: light')).toBeInTheDocument();
  });

  it('throws a clear error when useTheme is used without a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ThemeName />)).toThrow('useTheme must be used inside <ThemeProvider>');
  });
});
