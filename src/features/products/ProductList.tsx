import { useAppSelector } from '../../app/hooks';
import { ProductItem } from './ProductItem';

export function ProductList() {
  const { items, status, error } = useAppSelector((state) => state.products);

  if (status === 'loading') {
    return <p>Loading</p>;
  }
  if (status === 'failed') {
    return <p>Error: {error}</p>;
  }

  return (
    <ul>
      {items.map((product) => (
        <ProductItem key={product.id} product={product} />
      ))}
    </ul>
  );
}
