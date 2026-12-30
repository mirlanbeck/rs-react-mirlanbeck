import { Link, Outlet } from 'react-router';
import { useEffect } from 'react';
import { CartSummary } from '../features/cart/CartSummary';
import { ThemeToggle } from '../features/theme/ThemeToggle';
import { fetchAllProducts } from '../features/products/productsSlice';
import { useAppDispatch } from './hooks';

export function Layout() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(fetchAllProducts());
  }, [dispatch]);

  return (
    <div className="app">
      <header className="app-header">
        <Link className="app-header__brand" to="/">
          Mini-shop
        </Link>
        <ThemeToggle />
      </header>
      <div className="app-body">
        <main className="app-main">
          <Outlet />
        </main>
        <CartSummary />
      </div>
    </div>
  );
}
