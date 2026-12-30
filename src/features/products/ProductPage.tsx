import { Link, useParams } from 'react-router';
import { useAppSelector } from '../../app/hooks';
import { CartControls } from '../cart/CartControls';
import { formatPrice } from '../../utils/formatPrice';
import { LoadError } from './LoadError';

export function ProductPage() {
  const { id } = useParams();
  const product = useAppSelector((state) => state.products.items.find((p) => p.id === Number(id)));
  const status = useAppSelector((state) => state.products.status);

  if (status === 'idle' || status === 'loading') {
    return <p>Loading</p>;
  }
  if (status === 'failed') {
    return <LoadError />;
  }
  if (!product) {
    return (
      <>
        <p>Product not found</p>
        <Link to="/">← Back to products</Link>
      </>
    );
  }

  return (
    <article className="product-page">
      <Link className="back-link" to="/">
        ← Back to products
      </Link>
      <div className="product-page__body">
        <img className="product-page__image" src={product.image} alt={product.title} />
        <div className="product-page__info">
          <h1>{product.title}</h1>
          <p className="muted">{product.category}</p>
          <p className="product-page__price">Price: {formatPrice(product.price)}</p>
          <p>{product.description}</p>
          <CartControls productId={product.id} title={product.title} />
        </div>
      </div>
    </article>
  );
}
