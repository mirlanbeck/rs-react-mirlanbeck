import { useAppDispatch } from '../../app/hooks';
import { fetchAllProducts } from './productsSlice';

export function LoadError() {
  const dispatch = useAppDispatch();

  return (
    <div role="alert" className="notice">
      <p>Failed to load products</p>
      <button type="button" className="button" onClick={() => dispatch(fetchAllProducts())}>
        Retry
      </button>
    </div>
  );
}
