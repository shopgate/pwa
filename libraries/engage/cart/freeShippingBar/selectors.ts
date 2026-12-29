import { createSelector } from 'reselect';
import {
  CART_ITEM_TYPE_PRODUCT,
  CART_TOTALS_TYPE_SHIPPING,
  CART_TOTALS_TYPE_TAX,
} from '@shopgate/pwa-common-commerce/cart/constants';
import { getCart, getCartCoupons, getGrandTotal } from '@shopgate/pwa-common-commerce/cart/selectors';
import { DIRECT_SHIP } from '@shopgate/engage/locations/constants';
import { getCartFreeShippingBarSettings } from '@shopgate/engage/settings/selectors/appSettings';
import type { AppSettingsState } from '@shopgate/engage/settings/types/appSettings';
import type { FreeShippingBarState } from './reducer';

interface Cart {
  items: { type: string; fulfillment?: { method?: string } | null }[];
  totals: { type: string; amount?: number }[];
  /** Is false when the prices are shown without tax. */
  isTaxIncluded?: boolean;
}

export interface FreeShippingState extends AppSettingsState {
  freeShippingBar?: FreeShippingBarState;
}

export interface FreeShipping {
  /** Cart value from which shipping is free. */
  threshold: number;
  /** Is 0 once shipping is free. */
  missingAmount: number;
  /** Progress in percent, 100 once shipping is free. */
  progress: number;
}

/**
 * Selects whether the cart has a product that is shipped and not picked up.
 */
export const hasShippedProducts = createSelector(
  getCart as (state: unknown) => Cart,
  ({ items }) => items.some(({ type, fulfillment }) => (
    type === CART_ITEM_TYPE_PRODUCT && (!fulfillment || fulfillment.method === DIRECT_SHIP)
  ))
);

/**
 * Selects the value of the cart after discounts and without shipping costs. Tax is left out as well
 * when the prices are shown without it.
 */
const getCartValue = createSelector(
  getCart as (state: unknown) => Cart,
  getGrandTotal as (state: unknown) => number,
  ({ totals, isTaxIncluded }, grandTotal) => totals
    .filter(({ type }) => (
      type === CART_TOTALS_TYPE_SHIPPING
      || (type === CART_TOTALS_TYPE_TAX && isTaxIncluded === false)
    ))
    .reduce((value, { amount = 0 }) => value - amount, grandTotal)
);

/**
 * Selects whether the cart has a coupon that makes shipping free.
 */
const hasFreeShippingCoupon = createSelector(
  getCartCoupons as (state: unknown) => { coupon?: { freeShipping?: boolean } }[],
  coupons => coupons.some(({ coupon }) => coupon?.freeShipping)
);

/**
 * Selects how far the cart is from free shipping, or null when the bar is switched off or has no
 * amount. A coupon that makes shipping free counts as reached.
 */
export const getFreeShipping = createSelector(
  getCartFreeShippingBarSettings,
  getCartValue,
  hasFreeShippingCoupon,
  ({ show, threshold }, amount, hasCoupon): FreeShipping | null => {
    if (!show || threshold <= 0) {
      return null;
    }

    const missingAmount = hasCoupon
      ? 0
      : Math.max(0, Math.round((threshold - amount) * 100) / 100);

    return {
      threshold,
      missingAmount,
      progress: missingAmount === 0 ? 100 : Math.max(0, (1 - missingAmount / threshold) * 100),
    };
  }
);

/**
 * Selects the progress in percent that the free shipping bar showed last.
 * @param state The application state.
 * @returns The progress.
 */
export const getShownFreeShippingProgress = (
  state: FreeShippingState
): number => state.freeShippingBar?.shownProgress ?? 0;
