import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchAllProducts } from '../products/productsSlice';
import { selectCartCount, selectCartTotal } from './cartSlice';

export function CartSummary() {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);

  const status = useAppSelector((state) => state.products.status);
  const dispatch = useAppDispatch();

  if (count === 0) {
    return <aside>Cart is empty</aside>;
  }

  return (
    <aside>
      <p>Items: {count}</p>
      {status === 'loading' && <p>Loading…</p>}
      {status === 'failed' && (
        <>
          <p>No connection</p>
          <button type="button" onClick={() => dispatch(fetchAllProducts())}>
            Retry
          </button>
        </>
      )}
      {status === 'succeeded' && <p>Total: ${total.toFixed(2)}</p>}
    </aside>
  );
}
