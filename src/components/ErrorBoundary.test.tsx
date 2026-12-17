import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import CrashTestButton from './CrashTestButton';
import ErrorBoundary from './ErrorBoundary';

function renderCrashDemo() {
  const user = userEvent.setup();
  render(
    <ErrorBoundary
      renderFallback={(reset) => (
        <button type="button" onClick={reset}>
          Reset demo
        </button>
      )}
    >
      <CrashTestButton />
    </ErrorBoundary>,
  );
  return { user };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders its children when nothing throws', () => {
    renderCrashDemo();

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
  });

  it('shows the fallback and logs the error when a child throws', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { user } = renderCrashDemo();

    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('button', { name: 'Reset demo' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.objectContaining({
        message: 'Test error from the crash button',
      }),
      expect.any(String),
    );
  });

  it('renders the children again after reset', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { user } = renderCrashDemo();
    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    await user.click(screen.getByRole('button', { name: 'Reset demo' }));

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
  });
});
