import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { App } from './App';

function makeResponse(page: number, pages = 3) {
  return {
    info: { count: pages * 2, pages, next: null, prev: null },
    results: [
      {
        id: page * 10 + 1,
        name: `Rick ${page}`,
        status: 'Alive',
        species: 'Human',
        image: '',
      },
      {
        id: page * 10 + 2,
        name: `Morty ${page}`,
        status: 'Alive',
        species: 'Human',
        image: '',
      },
    ],
  };
}

function mockFetch(status = 200) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = new URL(String(input));
    const page = Number(url.searchParams.get('page'));
    return Promise.resolve(
      new Response(status === 200 ? JSON.stringify(makeResponse(page)) : '{"error":"x"}', {
        status,
      }),
    );
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function LocationDisplay() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <div data-testid="location">{location.pathname + location.search}</div>
      <button
        type="button"
        onClick={() => {
          void navigate(-1);
        }}
      >
        History back
      </button>
    </>
  );
}

function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('characters list', () => {
  it('adds ?page=1 to the URL when it is missing', async () => {
    mockFetch();
    renderAt('/');
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1');
    expect(screen.getByRole('heading', { name: /character catalog/iu })).toBeInTheDocument();
  });

  it('replaces an invalid page with 1', async () => {
    mockFetch();
    renderAt('/?page=abc');
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1');
  });

  it('loads the page from the URL and moves to the next page', async () => {
    const fetchMock = mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=2&search=rick');

    expect(await screen.findByText('Rick 2')).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=rick');

    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByText('Rick 3')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=3&search=rick');
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Previous' }));
    expect(await screen.findByText('Rick 2')).toBeInTheDocument();
  });
});

describe('search', () => {
  it('applies the search after the debounce delay and resets the page to 1', async () => {
    const fetchMock = mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=3');
    expect(await screen.findByText('Rick 3')).toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), ' rick ');
    // Not applied yet: the delay has not passed.
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=3');

    await waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=rick');
    });
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(String(fetchMock.mock.lastCall?.[0])).toContain('name=rick');
  });

  it('applies the search right away on Enter', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=2');
    await user.type(
      await screen.findByRole('searchbox', { name: 'Search characters' }),
      'morty{Enter}',
    );
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=morty');
  });

  it('removes the search from the URL when the field is cleared', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=2&search=rick');
    const input = await screen.findByRole('searchbox', {
      name: 'Search characters',
    });
    expect(input).toHaveValue('rick');

    await user.clear(input);
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=1$/u);
  });
});

describe('search field sync', () => {
  it('shows the URL search in the field after "Clear search"', async () => {
    mockFetch(404);
    const user = userEvent.setup();
    renderAt('/?page=1&search=zzzz');
    await user.click(await screen.findByRole('link', { name: 'Clear search' }));
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('');
  });
});

describe('search history', () => {
  it('keeps the page before the first search in history', async () => {
    mockFetch();
    const user = userEvent.setup();
    renderAt('/?page=3');
    await user.type(await screen.findByRole('searchbox', { name: 'Search characters' }), 'rick');
    await waitFor(() => {
      expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=rick');
    });
    await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'y{Enter}');
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=1&search=ricky');

    // "rick" -> "ricky" replaced the entry, so one Back returns to the page before the search.
    await user.click(screen.getByRole('button', { name: 'History back' }));
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/\?page=3$/u);
  });

  it('does not reset the page for a search with spaces in the link', async () => {
    const fetchMock = mockFetch();
    renderAt('/?page=3&search=%20rick');
    expect(await screen.findByText('Rick 3')).toBeInTheDocument();
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('name=rick');
    expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('rick');
    await new Promise((resolve) => {
      setTimeout(resolve, 500);
    });
    expect(screen.getByTestId('location')).toHaveTextContent('/?page=3&search=%20rick');
  });
});

describe('characters list edge cases', () => {
  it('hides Previous on the first page', async () => {
    mockFetch();
    renderAt('/?page=1');
    expect(await screen.findByText('Rick 1')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
  });

  it('shows "Nothing found" when the API answers 404', async () => {
    mockFetch(404);
    renderAt('/?page=999');
    expect(await screen.findByText(/nothing found/iu)).toBeInTheDocument();
  });

  it('offers to clear the search when nothing is found on page 1', async () => {
    mockFetch(404);
    renderAt('/?page=1&search=zzzz');
    expect(await screen.findByRole('link', { name: 'Clear search' })).toHaveAttribute(
      'href',
      '/?page=1',
    );
  });

  it('shows an error when the request fails', async () => {
    mockFetch(500);
    renderAt('/?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('500');
  });
});

describe('other routes', () => {
  it('renders the About page', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: /about the author/iu })).toBeInTheDocument();
  });

  it('renders the 404 page for an unknown route', () => {
    renderAt('/qwerty');
    expect(screen.getByRole('heading', { name: /page not found/iu })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to main page/iu })).toBeInTheDocument();
  });
});
