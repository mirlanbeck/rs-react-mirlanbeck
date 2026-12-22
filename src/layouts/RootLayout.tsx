import { Link, NavLink, Outlet, useMatch } from 'react-router';
import styles from './RootLayout.module.css';

function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;
}

export function RootLayout() {
  // "Characters" stays highlighted while a character's details are open.
  const isDetailsOpen = useMatch('/character/:id') !== null;

  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.logo}>
            <span className={styles.logoMark} aria-hidden="true" />
            <span className={styles.logoText}>Character Catalog</span>
          </Link>
          <nav className={styles.nav}>
            <NavLink
              to="/"
              end
              className={({ isActive }) => navClass({ isActive: isActive || isDetailsOpen })}
            >
              Characters
            </NavLink>
            <NavLink to="/about" className={navClass}>
              About
            </NavLink>
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </>
  );
}
