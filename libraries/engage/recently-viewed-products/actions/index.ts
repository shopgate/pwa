import fetchProductsById from '@shopgate/pwa-common-commerce/product/actions/fetchProductsById';
import type { AppThunk } from '@shopgate/engage/core/types';

const requests = new Map<string, Promise<void>>();

/**
 * Loads the recently viewed products that are not in the store yet. Places that need the same
 * products at the same time share one request, so each of them knows when it is done.
 * @param productIds The product ids.
 * @returns A thunk with a promise that resolves when the request is done, also after an error.
 */
export const fetchRecentlyViewedProducts = (
  productIds: string[]
): AppThunk<Promise<void>> => (dispatch) => {
  const key = productIds.join();
  const request = requests.get(key)
    ?? Promise.resolve(dispatch(fetchProductsById({ productIds })))
      .catch(() => null)
      .then(() => { requests.delete(key); });

  requests.set(key, request);
  return request;
};
