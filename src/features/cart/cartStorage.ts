import type { CartItem, CartState } from '../../types';

export const CART_STORAGE_KEY = 'mini-shop/cart';

function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'quantity' in value &&
    typeof value.id === 'number' &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

// Only `{ id, quantity }` is saved: product data always comes from the products list.
export function loadCart(): CartState {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return { items: [] };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { items: [] };
    }
    return { items: parsed.filter(isCartItem) };
  } catch {
    // Broken JSON or unavailable storage: start with an empty cart instead of crashing.
    return { items: [] };
  }
}

export function saveCart(cart: CartState): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart.items));
  } catch {
    // Quota exceeded or storage disabled: the cart keeps working in memory.
  }
}
