import { receivedVisibleProduct$ } from '@shopgate/engage/product/streams';
import type { AppDispatch } from '@shopgate/engage/core/types';
import { addRecentlyViewedProduct } from '../action-creators';

interface ReceivedProduct {
  action: { productData: { id: string; baseProductId?: string | null } };
  dispatch: AppDispatch;
}

/**
 * Keeps the list of the recently viewed products up to date.
 * @param subscribe The subscribe function.
 */
const recentlyViewedProducts = (
  subscribe: (stream: unknown, callback: (params: ReceivedProduct) => void) => void
) => {
  subscribe(receivedVisibleProduct$, ({ action, dispatch }) => {
    const { id, baseProductId } = action.productData;

    dispatch(addRecentlyViewedProduct(baseProductId || id));
  });
};

export default recentlyViewedProducts;
