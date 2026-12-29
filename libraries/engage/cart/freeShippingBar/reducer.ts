import type { Reducer, UnknownAction } from 'redux';
import { SET_FREE_SHIPPING_BAR_PROGRESS } from './actions';
import type { SetFreeShippingBarProgressAction } from './actions';

export interface FreeShippingBarState {
  /** The progress in percent that the customer saw last. */
  shownProgress: number;
}

type FreeShippingBarAction = SetFreeShippingBarProgressAction | UnknownAction;

const isSetProgressAction = (
  action: FreeShippingBarAction
): action is SetFreeShippingBarProgressAction => action.type === SET_FREE_SHIPPING_BAR_PROGRESS;

/**
 * Stores the progress the free shipping bar showed last, so that the bar continues from there when
 * the cart is opened again.
 * @param state The current state.
 * @param action The action object.
 * @returns The new state.
 */
const freeShippingBar: Reducer<FreeShippingBarState, FreeShippingBarAction> = (
  state = { shownProgress: 0 },
  action = { type: '' }
) => (isSetProgressAction(action) ? { shownProgress: action.progress } : state);

export default freeShippingBar;
