import type { Product } from '../../types';
import { Link } from 'react-router';
import { CartControls } from '../cart/CartControls';
import { formatPrice } from '../../utils/formatPrice';

type ProductItemProps = { product: Product };

export const ProductItem = ({ product }: ProductItemProps) => (
  <li className="product-card">
    <img className="product-card__image" src={product.image} alt="" loading="lazy" />
    <Link className="product-card__title" to={`/product/${product.id}`}>
      {product.title}
    </Link>
    <span className="product-card__price">{formatPrice(product.price)}</span>
    <CartControls productId={product.id} title={product.title} />
  </li>
);
