import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { itemAdded, itemDecremented, itemIncremented } from './cartSlice';

type CartControlsProps = { productId: number; title: string };

// Subscribes only to this product's quantity (a number), so "+" on one product
// re-renders only that product's controls.
export function CartControls({ productId, title }: CartControlsProps) {
  const quantity = useAppSelector(
    (state) => state.cart.items.find((item) => item.id === productId)?.quantity ?? 0,
  );
  const dispatch = useAppDispatch();

  if (quantity === 0) {
    return (
      <button type="button" className="button" onClick={() => dispatch(itemAdded(productId))}>
        Add to Cart
      </button>
    );
  }

  return (
    <div className="stepper">
      <button
        type="button"
        className="button stepper__button"
        aria-label={`Decrease quantity of ${title}`}
        onClick={() => dispatch(itemDecremented(productId))}
      >
        −
      </button>
      <output className="stepper__value" aria-label={`Quantity of ${title}`}>
        {quantity}
      </output>
      <button
        type="button"
        className="button stepper__button"
        aria-label={`Increase quantity of ${title}`}
        onClick={() => dispatch(itemIncremented(productId))}
      >
        +
      </button>
    </div>
  );
}
