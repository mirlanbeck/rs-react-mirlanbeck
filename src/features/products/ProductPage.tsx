import { useParams } from 'react-router';
import { useAppSelector } from '../../app/hooks';

export function ProductPage() {
  const { id } = useParams();
  const product = useAppSelector((state) => state.products.items.find((p) => p.id === Number(id)));
  const status = useAppSelector((state) => state.products.status);
  if (status === 'loading') {
    return <p>Loading</p>;
  }
  if (status === 'failed') {
    return <p>Failed to load products</p>;
  }
  if (!product) {
    return <p>Product not found</p>;
  }

  return (
    <>
      <h1>{product.title}</h1>
      <p>Price: ${product.price.toFixed(2)}</p>
    </>
  );
}
