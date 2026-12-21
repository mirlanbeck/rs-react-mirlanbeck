import { render } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { App } from '../App';

function makeCharacter(id: number, name: string) {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    image: '',
    origin: { name: 'Earth (C-137)' },
    location: { name: 'Citadel of Ricks' },
  };
}

function makeResponse(page: number, pages = 3) {
  return {
    info: { count: pages * 2, pages, next: null, prev: null },
    results: [
      makeCharacter(page * 10 + 1, `Rick ${page}`),
      makeCharacter(page * 10 + 2, `Morty ${page}`),
    ],
  };
}

function jsonResponse(body: unknown, status: number) {
  return new Response(status === 200 ? JSON.stringify(body) : '{"error":"x"}', { status });
}

/**
 * Fakes the Rick & Morty API.
 * `/api/character?page=N` → list (status `listStatus`), `/api/character/:id` → "Details N" (status `detailStatus`).
 */
export function mockFetch(listStatus = 200, detailStatus = 200) {
  const fetchMock = vi.fn((input: RequestInfo | URL) => {
    const url = new URL(String(input));
    const detailMatch = /\/character\/(\d+)$/u.exec(url.pathname);
    if (detailMatch) {
      const id = Number(detailMatch[1]);
      return Promise.resolve(jsonResponse(makeCharacter(id, `Details ${id}`), detailStatus));
    }
    const page = Number(url.searchParams.get('page'));
    return Promise.resolve(jsonResponse(makeResponse(page), listStatus));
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
