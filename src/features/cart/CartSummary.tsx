import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { formatPrice } from '../../utils/formatPrice';
import { itemRemoved, selectCartCount, selectCartLines, selectCartTotal } from './cartSlice';

export function CartSummary() {
  const count = useAppSelector(selectCartCount);
  const total = useAppSelector(selectCartTotal);
  const lines = useAppSelector(selectCartLines);
  const status = useAppSelector((state) => state.products.status);
  const dispatch = useAppDispatch();

  return (
    <aside className="cart" aria-label="Cart">
      <h2 className="cart__title">Cart</h2>
      {count === 0 ? (
        <p className="muted">Cart is empty</p>
      ) : (
        <>
          <p>Items: {count}</p>
          {(status === 'idle' || status === 'loading') && <p className="muted">Loading…</p>}
          {status === 'failed' && <p className="muted">Total unavailable</p>}
          {status === 'succeeded' && (
            <>
              <ul className="cart__lines">
                {lines.map((line) => (
                  <li key={line.id} className="cart__line">
                    <span className={line.product ? 'cart__name' : 'cart__name muted'}>
                      {line.product?.title ?? 'Unavailable item'}
                    </span>
                    <span>× {line.quantity}</span>
                    <span>
                      {line.product
                        ? formatPrice(line.product.price * line.quantity)
                        : 'Not in total'}
                    </span>
                    <button
                      type="button"
                      className="button button--ghost button--small"
                      aria-label={`Remove ${line.product?.title ?? 'unavailable item'} from cart`}
                      onClick={() => dispatch(itemRemoved(line.id))}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <p className="cart__total">Total: {formatPrice(total)}</p>
            </>
          )}
        </>
      )}
    </aside>
  );
}
