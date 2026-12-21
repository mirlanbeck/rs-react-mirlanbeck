import { Link, Navigate, Outlet, useLocation, useMatch, useSearchParams } from 'react-router';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCharacters } from '../hooks/useCharacters';
import { getPageHref, parsePage, parseSearch } from '../utils/pagination';

/** API answered 404: out-of-range page → back to page 1 with the same search; empty search result → clear it. */
function NothingFound({ page }: { page: number }) {
  const [searchParams] = useSearchParams();
  return (
    <p>
      Nothing found.{' '}
      {page > 1 ? (
        <Link to={{ pathname: '/', search: getPageHref(searchParams, 1) }}>
          Go to the first page
        </Link>
      ) : (
        <Link to="/?page=1">Clear search</Link>
      )}
    </p>
  );
}

interface CharacterListProps {
  page: number;
  search: string;
}

function CharacterList({ page, search }: CharacterListProps) {
  const [searchParams] = useSearchParams();
  const { isLoading, data, error } = useCharacters(page, search);
  // Details already open: switching to another card replaces the history entry instead of adding one.
  const isDetailsOpen = useMatch('/character/:id') !== null;

  if (isLoading) {
    return <p>Loading…</p>;
  }
  if (error) {
    return <p role="alert">Something went wrong: {error}</p>;
  }
  if (!data) {
    return <NothingFound page={page} />;
  }

  return (
    <>
      <ul>
        {data.results.map((character) => (
          <li key={character.id}>
            <img src={character.image} alt="" width={48} height={48} />
            <Link
              to={`/character/${character.id}?${searchParams.toString()}`}
              replace={isDetailsOpen}
            >
              {character.name}
            </Link>{' '}
            ({character.species}, {character.status})
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={data.info.pages} />
    </>
  );
}

export function CharactersPage() {
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const page = parsePage(searchParams.get('page'));
  const search = parseSearch(searchParams);

  // Missing or invalid ?page (/, ?page=abc, /character/5): fix the URL without a new history entry.
  // Keep the pathname, so a direct details link stays on the details.
  if (page === null) {
    return <Navigate to={{ pathname, search: getPageHref(searchParams, 1) }} replace />;
  }

  return (
    <>
      <h1>Character catalog</h1>
      <SearchForm />
      {/* List and details side by side. */}
      <div
        style={{
          display: 'flex',
          gap: '2rem',
          alignItems: 'flex-start',
        }}
      >
        <section>
          <CharacterList page={page} search={search} />
        </section>
        <Outlet />
      </div>
    </>
  );
}
