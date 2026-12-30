import { CART_STORAGE_KEY, loadCart, saveCart } from './cartStorage';
import { itemAdded } from './cartSlice';
import { fetchAllProducts } from '../products/productsSlice';
import { makeStore, persistCart } from '../../app/store';

describe('cartStorage', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('returns an empty cart when nothing is saved', () => {
    expect(loadCart()).toEqual({ items: [] });
  });

  it('restores saved cart items', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{ id: 1, quantity: 2 }]));
    expect(loadCart()).toEqual({ items: [{ id: 1, quantity: 2 }] });
  });

  it('returns an empty cart for broken JSON', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not json');
    expect(loadCart()).toEqual({ items: [] });
  });

  it('returns an empty cart when the saved value is not an array', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ id: 1 }));
    expect(loadCart()).toEqual({ items: [] });
  });

  it('drops malformed entries and keeps valid ones', () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        { id: 1, quantity: 2 },
        { id: '2', quantity: 1 },
        { id: 3, quantity: 0 },
        { id: 4, quantity: 1.5 },
        null,
      ]),
    );
    expect(loadCart()).toEqual({ items: [{ id: 1, quantity: 2 }] });
  });

  it('saves only id and quantity', () => {
    saveCart({ items: [{ id: 5, quantity: 3 }] });
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBe('[{"id":5,"quantity":3}]');
  });

  it('does not throw when storage is full or blocked', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => saveCart({ items: [{ id: 1, quantity: 1 }] })).not.toThrow();
  });
});

describe('persistCart', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('writes the cart to localStorage when it changes', () => {
    const store = makeStore();
    persistCart(store);
    store.dispatch(itemAdded(7));
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]')).toEqual([
      { id: 7, quantity: 1 },
    ]);
  });

  it('does not write when an action leaves the cart unchanged', () => {
    const store = makeStore();
    persistCart(store);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    store.dispatch(fetchAllProducts.fulfilled([], 'req-1'));
    expect(setItem).not.toHaveBeenCalled();
  });

  it('starts from a preloaded cart', () => {
    const store = makeStore({ cart: { items: [{ id: 2, quantity: 4 }] } });
    expect(store.getState().cart.items).toEqual([{ id: 2, quantity: 4 }]);
  });
});
