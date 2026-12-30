import type { Product } from '../../types';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { itemAdded, itemDecremented, itemIncremented } from '../cart/cartSlice';
import { Link } from 'react-router';

type ProductCardProps = { product: Product };

export const ProductItem = ({ product }: ProductCardProps) => {
  const quantity = useAppSelector(
    (state) => state.cart.items.find((item) => item.id === product.id)?.quantity ?? 0,
  );

  const dispatch = useAppDispatch();

  return (
    <li>
      <Link to={`/product/${product.id}`}>{product.title}</Link>
      <span>{product.price}</span>

      {quantity === 0 ? (
        <button type="button" onClick={() => dispatch(itemAdded(product.id))}>
          Add to Cart
        </button>
      ) : (
        <>
          <button type="button" onClick={() => dispatch(itemDecremented(product.id))}>
            -
          </button>
          <span>{quantity}</span>
          <button type="button" onClick={() => dispatch(itemIncremented(product.id))}>
            +
          </button>
        </>
      )}
    </li>
  );
};
