import { Outlet } from 'react-router';
import { CartSummary } from '../features/cart/CartSummary';
import { useAppDispatch } from './hooks';
import { useEffect } from 'react';
import { fetchAllProducts } from '../features/products/productsSlice';

export function Layout() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    dispatch(fetchAllProducts());
  }, [dispatch]);

  return (
    <>
      <CartSummary />
      <Outlet />
    </>
  );
}
