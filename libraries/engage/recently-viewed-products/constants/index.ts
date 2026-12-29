import type { RecentlyViewedProductsArea } from '../types';

export const ADD_RECENTLY_VIEWED_PRODUCT = 'ADD_RECENTLY_VIEWED_PRODUCT';

export const RECENTLY_VIEWED_PRODUCTS_LIMIT = 20;

export const RECENTLY_VIEWED_PRODUCTS_PORTALS: Record<RecentlyViewedProductsArea, string> = {
  cart: 'cart.recently-viewed-products',
  favorites: 'favorites.recently-viewed-products',
  search: 'search.recently-viewed-products',
  product: 'product.recently-viewed-products',
};
