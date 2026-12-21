import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockFetch, renderAt } from '../test/test-utils';

afterEach(() => {
  vi.unstubAllGlobals();
});

const details = () => screen.queryByRole('complementary', { name: 'Character details' });

describe('character details: open and close', () => {
  it('shows no details on first load', async () => {
    mockFetch();
    renderAt('/?page=1');
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(details()).not.toBeInTheDocument();
  });

  it('opens details beside the list, keeping page and search in the URL', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=1&search=rick');

    await user.click(await screen.findByRole('link', { name: 'Rick 1' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/character/11?page=1&search=rick');
    expect(await screen.findByRole('heading', { name: 'Details 11' })).toBeInTheDocument();
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
    // The list is still there.
    expect(screen.getByRole('link', { name: 'Morty 1' })).toBeInTheDocument();
  });

  it('closes details and keeps the query', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/character/11?page=1&search=rick');
    expect(await screen.findByRole('heading', { name: 'Details 11' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Close' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=rick');
    expect(details()).not.toBeInTheDocument();
  });

  it('adds ?page=1 to a direct details link and keeps the details open', async () => {
    mockFetch();
    renderAt('/character/11');
    expect(await screen.findByRole('heading', { name: 'Details 11' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/character/11?page=1');
  });
});

describe('character details: loading', () => {
  it('shows a loading indicator while details load', async () => {
    mockFetch();
    const listFetch = vi.mocked(fetch);
    // Details never answer: the panel must stay in the loading state.
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) =>
        String(input).includes('/character/11') ? new Promise(() => {}) : listFetch(input),
      ),
    );
    renderAt('/character/11?page=1');
    expect(await screen.findByText('Loading details…')).toBeInTheDocument();
  });
});

describe('character details: history and closing rules', () => {
  it('switching cards does not add history entries', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=1');

    await user.click(await screen.findByRole('link', { name: 'Rick 1' }));
    await user.click(screen.getByRole('link', { name: 'Morty 1' }));
    expect(await screen.findByRole('heading', { name: 'Details 12' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'History back' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=1$/u);
  });

  it('closes details when the page changes', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/character/11?page=1');
    expect(await screen.findByRole('heading', { name: 'Details 11' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Next' }));

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=2$/u);
    expect(details()).not.toBeInTheDocument();
  });

  it('closes details on a new search', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/character/11?page=1');
    expect(await screen.findByRole('heading', { name: 'Details 11' })).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'morty{Enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=morty');
    expect(details()).not.toBeInTheDocument();
  });
});

describe('character details: invalid id and errors', () => {
  it('shows "Character not found" for a non-numeric id without a request', async () => {
    const fetchMock = mockFetch();
    renderAt('/character/abc?page=1');
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(screen.getByText('Character not found.')).toBeInTheDocument();
    const urls = fetchMock.mock.calls.map(([input]) => String(input));
    expect(urls.some((url) => url.includes('/character/abc'))).toBe(false);
  });

  it('shows "Character not found" when the API answers 404', async () => {
    mockFetch(200, 404);
    renderAt('/character/999999?page=1');
    expect(await screen.findByText('Character not found.')).toBeInTheDocument();
    // The list next to it still works.
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
  });

  it('shows an error when the details request fails', async () => {
    mockFetch(200, 500);
    renderAt('/character/11?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
  });
});
