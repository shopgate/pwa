import { createSelector } from 'reselect';
import { getProducts as getProductsSelector } from '@shopgate/engage/product/selectors/product';
import type { RecentlyViewedProductsState } from '../types';

/** A product of the list with the fields that decide whether it is shown. */
export interface RecentlyViewedProduct {
  id: string;
  active?: boolean;
  baseProductId?: string | null;
}

type ProductsById = Record<string, { productData?: RecentlyViewedProduct } | undefined>;

interface State {
  recentlyViewedProducts?: RecentlyViewedProductsState;
}

const EMPTY_PRODUCT_IDS: string[] = [];

const getProducts = getProductsSelector as unknown as (state: State) => ProductsById;

/**
 * Selects the ids of the recently viewed products, last viewed first.
 * @param state The application state.
 * @returns The product ids.
 */
export const getRecentlyViewedProductIds = (state: State): string[] => (
  state.recentlyViewedProducts?.productIds ?? EMPTY_PRODUCT_IDS
);

/**
 * Selects the recently viewed products that are loaded and still available, last viewed first.
 * Variants are left out, since the list of the extension can hold them next to their base product.
 */
export const getRecentlyViewedProducts = createSelector(
  getRecentlyViewedProductIds,
  getProducts,
  (productIds, products) => productIds
    .map(id => products[id]?.productData)
    .filter((product): product is RecentlyViewedProduct => (
      !!product?.id && product.active !== false && !product.baseProductId
    ))
);
