import { Link, useSearchParams } from 'react-router';
import { getPageHref } from '../utils/pagination';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  totalPages: number;
}

// pathname '/': changing the page goes back to the list and closes open details.
export function Pagination({ page, totalPages }: PaginationProps) {
  const [searchParams] = useSearchParams();

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      {page > 1 && (
        <Link
          className={styles.link}
          to={{ pathname: '/', search: getPageHref(searchParams, page - 1) }}
        >
          <span aria-hidden="true">← </span>Previous
        </Link>
      )}
      <span className={styles.info}>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && (
        <Link
          className={styles.link}
          to={{ pathname: '/', search: getPageHref(searchParams, page + 1) }}
        >
          Next<span aria-hidden="true"> →</span>
        </Link>
      )}
    </nav>
  );
}
