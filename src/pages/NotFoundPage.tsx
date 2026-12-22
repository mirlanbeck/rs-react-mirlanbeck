import { Link } from 'react-router';
import styles from './InfoPage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.card}>
      <p className={styles.code} aria-hidden="true">
        404
      </p>
      <h1>Page not found</h1>
      <p className={styles.text}>This page got lost somewhere in the multiverse.</p>
      <Link className={styles.button} to="/">
        Back to main page
      </Link>
    </section>
  );
}
