export const SET_FREE_SHIPPING_BAR_PROGRESS = 'SET_FREE_SHIPPING_BAR_PROGRESS';

export interface SetFreeShippingBarProgressAction {
  type: typeof SET_FREE_SHIPPING_BAR_PROGRESS;
  progress: number;
}

/**
 * Creates the action that stores the progress the free shipping bar showed last.
 * @param progress The progress in percent.
 * @returns The action.
 */
export const setFreeShippingBarProgress = (progress: number): SetFreeShippingBarProgressAction => ({
  type: SET_FREE_SHIPPING_BAR_PROGRESS,
  progress,
});
