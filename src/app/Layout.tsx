import { Outlet } from 'react-router';
import { CartSummary } from '../features/cart/CartSummary';

export function Layout() {
  return (
    <>
      <CartSummary />
      <Outlet />
    </>
  );
}
