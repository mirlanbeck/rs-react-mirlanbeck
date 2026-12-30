import { useAppSelector } from '../../app/hooks';
import { LoadError } from './LoadError';
import { ProductItem } from './ProductItem';

export function ProductList() {
  const items = useAppSelector((state) => state.products.items);
  const status = useAppSelector((state) => state.products.status);

  if (status === 'idle' || status === 'loading') {
    return <p>Loading</p>;
  }
  if (status === 'failed') {
    return <LoadError />;
  }

  return (
    <section>
      <h1>Products</h1>
      {items.length === 0 ? (
        <p>No products yet</p>
      ) : (
        <ul className="product-grid" aria-label="Products">
          {items.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
}
