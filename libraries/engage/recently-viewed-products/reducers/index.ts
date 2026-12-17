import type { Reducer, UnknownAction } from 'redux';
import type { AddRecentlyViewedProductAction } from '../action-creators';
import { ADD_RECENTLY_VIEWED_PRODUCT, RECENTLY_VIEWED_PRODUCTS_LIMIT } from '../constants';
import { EXTENSION_RECEIVE_ACTION, readExtensionProductIds } from '../helpers/extension';
import type { RecentlyViewedProductsState } from '../types';

/**
 * Cleans up a list of product ids.
 * @param productIds The product ids, last viewed first.
 * @returns Every id once, up to the limit.
 */
const toProductIds = (productIds: unknown): string[] => (
  Array.isArray(productIds)
    ? Array.from(new Set(productIds.filter((id): id is string => !!id && typeof id === 'string')))
      .slice(0, RECENTLY_VIEWED_PRODUCTS_LIMIT)
    : []
);

/**
 * Stores the products that were viewed on this device. The list of the extension
 * "@shopgate/recently-viewed-products" is taken over.
 * @param state The current state.
 * @param action The action object.
 * @returns The new state.
 */
const recentlyViewedProducts: Reducer<
  RecentlyViewedProductsState,
  AddRecentlyViewedProductAction | UnknownAction
> = (
  state = { productIds: toProductIds(readExtensionProductIds()) },
  action = { type: '' }
) => {
  switch (action.type) {
    case ADD_RECENTLY_VIEWED_PRODUCT:
      return state.productIds[0] === action.productId ? state : {
        productIds: toProductIds([action.productId, ...state.productIds]),
      };
    case EXTENSION_RECEIVE_ACTION:
      return {
        productIds: toProductIds([...state.productIds, ...toProductIds(action.productIds)]),
      };
    default:
      return state;
  }
};

export default recentlyViewedProducts;
