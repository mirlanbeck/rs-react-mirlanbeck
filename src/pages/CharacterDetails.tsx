import { Link, useParams, useSearchParams } from 'react-router';
import { useCharacter } from '../hooks/useCharacter';
import { parseId } from '../utils/pagination';
import styles from './CharacterDetails.module.css';

interface CharacterInfoProps {
  id: number;
}

function CharacterInfo({ id }: CharacterInfoProps) {
  const { isLoading, data, error } = useCharacter(id);

  if (isLoading) {
    return <p className={styles.message}>Loading details…</p>;
  }
  if (error) {
    return (
      <p className={styles.error} role="alert">
        Something went wrong: {error}
      </p>
    );
  }
  if (!data) {
    return <p className={styles.message}>Character not found.</p>;
  }

  return (
    <>
      <img className={styles.photo} src={data.image} alt={data.name} width={300} height={300} />
      <h2 className={styles.title}>{data.name}</h2>
      <dl className={styles.fields}>
        <dt>Status</dt>
        <dd>{data.status}</dd>
        <dt>Species</dt>
        <dd>{data.species}</dd>
        <dt>Gender</dt>
        <dd>{data.gender}</dd>
        <dt>Origin</dt>
        <dd>{data.origin.name}</dd>
        <dt>Location</dt>
        <dd>{data.location.name}</dd>
      </dl>
    </>
  );
}

export function CharacterDetails() {
  const params = useParams();
  const id = parseId(params.id);
  const [searchParams] = useSearchParams();

  return (
    <aside className={styles.panel} aria-label="Character details">
      {/* Back to the list with the same page and search. */}
      <Link className={styles.close} to={`/?${searchParams.toString()}`}>
        <span aria-hidden="true">✕</span> Close
      </Link>
      {/* Invalid id (/character/abc): no request, the list next to it keeps working. */}
      {id === null ? (
        <p className={styles.message}>Character not found.</p>
      ) : (
        <CharacterInfo id={id} />
      )}
    </aside>
  );
}
