import { Link, Navigate, Outlet, useLocation, useMatch, useSearchParams } from 'react-router';
import { Pagination } from '../components/Pagination';
import { SearchForm } from '../components/SearchForm';
import { useCharacters } from '../hooks/useCharacters';
import type { Character } from '../api/characters';
import { getPageHref, parsePage, parseSearch } from '../utils/pagination';
import styles from './CharactersPage.module.css';

/** API answered 404: out-of-range page → back to page 1 with the same search; empty search result → clear it. */
function NothingFound({ page }: { page: number }) {
  const [searchParams] = useSearchParams();
  return (
    <p className={styles.message}>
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

const STATUS_DOT: Record<Character['status'], string | undefined> = {
  Alive: styles.dotAlive,
  Dead: styles.dotDead,
  unknown: undefined,
};

interface CharacterCardProps {
  character: Character;
  href: string;
  isSelected: boolean;
  replace: boolean;
}

function CharacterCard({ character, href, isSelected, replace }: CharacterCardProps) {
  return (
    <li className={isSelected ? `${styles.card} ${styles.cardActive}` : styles.card}>
      <img className={styles.avatar} src={character.image} alt="" width={64} height={64} />
      <div className={styles.cardText}>
        <Link
          className={styles.name}
          to={href}
          replace={replace}
          aria-current={isSelected ? 'true' : undefined}
        >
          {character.name}
        </Link>
        <span className={styles.meta}>
          <span
            className={`${styles.dot} ${STATUS_DOT[character.status] ?? ''}`}
            aria-hidden="true"
          />
          {character.species} · {character.status}
        </span>
      </div>
    </li>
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
  const selectedId = useMatch('/character/:id')?.params.id;
  const isDetailsOpen = selectedId !== undefined;

  if (isLoading) {
    return <p className={styles.message}>Loading…</p>;
  }
  if (error) {
    return (
      <p className={styles.error} role="alert">
        Something went wrong: {error}
      </p>
    );
  }
  if (!data) {
    return <NothingFound page={page} />;
  }

  return (
    <>
      <ul className={styles.grid}>
        {data.results.map((character) => (
          <CharacterCard
            key={character.id}
            character={character}
            href={`/character/${character.id}?${searchParams.toString()}`}
            isSelected={String(character.id) === selectedId}
            replace={isDetailsOpen}
          />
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
      <div className={styles.intro}>
        <h1>Character catalog</h1>
        <p className={styles.subtitle}>Browse every character from the Rick and Morty universe.</p>
        <SearchForm />
      </div>
      {/* List and details side by side. */}
      <div className={styles.layout}>
        <section className={styles.listColumn}>
          <CharacterList page={page} search={search} />
        </section>
        <Outlet />
      </div>
    </>
  );
}
