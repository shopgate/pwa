import { ADD_RECENTLY_VIEWED_PRODUCT } from '../constants';

export interface AddRecentlyViewedProductAction {
  type: typeof ADD_RECENTLY_VIEWED_PRODUCT;
  productId: string;
}

/**
 * Creates the action that puts a product at the start of the recently viewed products.
 * @param productId The id of the base product.
 * @returns The action.
 */
export const addRecentlyViewedProduct = (productId: string): AddRecentlyViewedProductAction => ({
  type: ADD_RECENTLY_VIEWED_PRODUCT,
  productId,
});
