import { Link, Navigate, Outlet, useSearchParams } from 'react-router';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCharacters } from '../hooks/useCharacters';
import { getPageHref, parsePage, parseSearch } from '../utils/pagination';

interface CharacterListProps {
  page: number;
  search: string;
}

function CharacterList({ page, search }: CharacterListProps) {
  const [searchParams] = useSearchParams();
  const { isLoading, data, error } = useCharacters(page, search);

  if (isLoading) {
    return <p>Loading…</p>;
  }
  if (error) {
    return <p role="alert">Something went wrong: {error}</p>;
  }
  if (!data) {
    return (
      <p>
        Nothing found.{' '}
        {page > 1 ? (
          <Link to={getPageHref(searchParams, 1)}>Go to the first page</Link>
        ) : (
          <Link to="/?page=1">Clear search</Link>
        )}
      </p>
    );
  }

  return (
    <>
      <ul>
        {data.results.map((character) => (
          <li key={character.id}>
            <img src={character.image} alt="" width={48} height={48} />
            <span>{character.name}</span> ({character.species}, {character.status})
          </li>
        ))}
      </ul>
      <Pagination page={page} totalPages={data.info.pages} />
    </>
  );
}

export function CharactersPage() {
  const [searchParams] = useSearchParams();
  const page = parsePage(searchParams.get('page'));
  const search = parseSearch(searchParams);

  // Missing or invalid ?page (/, ?page=abc, ?page=-5): fix the URL without a new history entry.
  if (page === null) {
    return <Navigate to={getPageHref(searchParams, 1)} replace />;
  }

  return (
    <>
      <h1>Character catalog</h1>
      <SearchForm />
      <div>
        <section>
          <CharacterList page={page} search={search} />
        </section>
        <Outlet />
      </div>
    </>
  );
}
