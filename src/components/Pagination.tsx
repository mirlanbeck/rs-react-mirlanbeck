import { Link, useSearchParams } from 'react-router';
import { getPageHref } from '../utils/pagination';

interface PaginationProps {
  page: number;
  totalPages: number;
}

export function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  return (
    <nav aria-label="Pagination">
      {page > 1 && <Link to={getPageHref(searchParams, page - 1)}>Previous</Link>}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && <Link to={getPageHref(searchParams, page + 1)}>Next</Link>}
    </nav>
  );
}
