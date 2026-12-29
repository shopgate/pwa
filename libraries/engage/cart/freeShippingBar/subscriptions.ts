import { cartReceived$ } from '@shopgate/pwa-common-commerce/cart/streams';
import type { AppDispatch } from '@shopgate/engage/core/types';
import { setFreeShippingBarProgress } from './actions';
import { getFreeShipping, getShownFreeShippingProgress } from './selectors';
import type { FreeShippingState } from './selectors';

interface CallbackParams {
  dispatch: AppDispatch;
  getState: () => FreeShippingState;
}

/**
 * Lowers the stored progress when the cart value drops, e.g. after an order, so that the next time
 * free shipping is reached counts as new.
 * @param subscribe The subscribe function.
 */
const freeShippingBar = (
  subscribe: (stream: unknown, callback: (params: CallbackParams) => void) => void
) => {
  subscribe(cartReceived$, ({ dispatch, getState }) => {
    const freeShipping = getFreeShipping(getState());

    if (freeShipping && freeShipping.progress < getShownFreeShippingProgress(getState())) {
      dispatch(setFreeShippingBarProgress(freeShipping.progress));
    }
  });
};

export default freeShippingBar;
