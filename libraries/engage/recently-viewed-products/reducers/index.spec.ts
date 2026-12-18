import { addRecentlyViewedProduct } from '../action-creators';
import recentlyViewedProducts from './index';

const EXTENSION_STORAGE_KEY = '@shopgate/recently-viewed-products@2.0.0/productList';

describe('recently viewed products reducer', () => {
  afterEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    expect(recentlyViewedProducts(undefined, { type: 'INIT' })).toEqual({ productIds: [] });
  });

  it('starts with the list of the extension', () => {
    window.localStorage.setItem(EXTENSION_STORAGE_KEY, '["b", "a", "b", null]');

    expect(recentlyViewedProducts(undefined, { type: 'INIT' })).toEqual({ productIds: ['b', 'a'] });
  });

  it.each(['{"a":1}', 'broken'])('ignores the invalid list %p of the extension', (stored) => {
    window.localStorage.setItem(EXTENSION_STORAGE_KEY, stored);

    expect(recentlyViewedProducts(undefined, { type: 'INIT' })).toEqual({ productIds: [] });
  });

  it('puts a viewed product first and keeps it once', () => {
    expect(recentlyViewedProducts(
      { productIds: ['c', 'b', 'a'] },
      addRecentlyViewedProduct('a')
    )).toEqual({ productIds: ['a', 'c', 'b'] });
  });

  it('keeps the state when the first product is viewed again', () => {
    const state = { productIds: ['b', 'a'] };

    expect(recentlyViewedProducts(state, addRecentlyViewedProduct('b'))).toBe(state);
  });

  it('keeps 20 products', () => {
    const productIds = Array.from({ length: 20 }, (_, index) => `p${index}`);
    const state = recentlyViewedProducts({ productIds }, addRecentlyViewedProduct('new'));

    expect(state.productIds).toHaveLength(20);
    expect(state.productIds[0]).toBe('new');
    expect(state.productIds).not.toContain('p19');
  });

  it('appends the products that the extension loads', () => {
    expect(recentlyViewedProducts({ productIds: ['c', 'b'] }, {
      type: 'RESPONSE_RECENTLY_VIEWED_PRODUCTS',
      productIds: ['b', 'a'],
    })).toEqual({ productIds: ['c', 'b', 'a'] });
  });
});
