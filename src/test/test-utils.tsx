import { render } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { App } from '../App';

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

export function mockFetch(status = 200) {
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

export function renderAt(url: string) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <App />
      <LocationDisplay />
    </MemoryRouter>,
  );
}
