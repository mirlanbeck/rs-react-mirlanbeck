import { Link, useParams, useSearchParams } from 'react-router';
import { useCharacter } from '../hooks/useCharacter';
import { parseId } from '../utils/pagination';

interface CharacterInfoProps {
  id: number;
}

function CharacterInfo({ id }: CharacterInfoProps) {
  const { isLoading, data, error } = useCharacter(id);

  if (isLoading) {
    return <p>Loading details…</p>;
  }
  if (error) {
    return <p role="alert">Something went wrong: {error}</p>;
  }
  if (!data) {
    return <p>Character not found.</p>;
  }

  return (
    <>
      <h2>{data.name}</h2>
      <img src={data.image} alt={data.name} width={200} height={200} />
      <dl>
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
    <aside aria-label="Character details">
      {/* Back to the list with the same page and search. */}
      <Link to={`/?${searchParams.toString()}`}>Close</Link>
      {/* Invalid id (/character/abc): no request, the list next to it keeps working. */}
      {id === null ? <p>Character not found.</p> : <CharacterInfo id={id} />}
    </aside>
  );
}
