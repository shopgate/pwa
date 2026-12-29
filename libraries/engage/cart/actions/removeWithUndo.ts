import once from 'lodash/once';
import { getProductDataById } from '@shopgate/engage/product/selectors/product';
import addCouponsToCart from '@shopgate/pwa-common-commerce/cart/actions/addCouponsToCart';
import addProductsToCart from '@shopgate/pwa-common-commerce/cart/actions/addProductsToCart';
import deleteCouponsFromCart from '@shopgate/pwa-common-commerce/cart/actions/deleteCouponsFromCart';
import deleteProductsFromCart from '@shopgate/pwa-common-commerce/cart/actions/deleteProductsFromCart';
import { messagesHaveErrors } from '@shopgate/pwa-common-commerce/cart/helpers';
import { getCartItemById } from '@shopgate/pwa-common-commerce/cart/selectors';
import { OPTION_TYPE_SELECT } from '@shopgate/pwa-common-commerce/product/constants';
import fetchProductOptions from '@shopgate/pwa-common-commerce/product/actions/fetchProductOptions';
import {
  getRawProductOptions,
  hasProductOptions,
} from '@shopgate/pwa-common-commerce/product/selectors/options';
import { ToastProvider } from '@shopgate/pwa-common/providers';
import { UIEvents } from '@shopgate/pwa-core';
import type { AppThunk } from '../../core/types';

const UNDO_TOAST_ID = 'cart.undo';
const UNDO_FAILED_TOAST_ID = 'cart.undo_failed';

/** A name and value line of a cart item, for example a selected option. */
interface CartItemProperty {
  label: string;
  value: string;
}

interface ProductOption {
  id: string;
  label: string;
  type: string;
  required?: boolean;
  values?: { id: string; label: string }[];
}

/** A selected option the way the pipeline that adds products to the cart takes it. */
interface AddToCartOption {
  id: string;
  type: string;
  value: string;
}

interface CartResult {
  messages?: { type?: string }[];
}

interface Fulfillment {
  method: string;
  location: { code?: string; name?: string };
}

interface CartItem {
  quantity: number;
  fulfillment?: Fulfillment | null;
  /** Null for a single purchase, missing when the shop has no subscriptions. */
  subscription?: { id: string } | null;
  product: {
    id: string;
    properties?: CartItemProperty[];
  };
}

/**
 * Finds the options that were selected for a cart item. Cart items only carry the names of their
 * options, while adding a product takes the ids.
 * @param properties The properties of the cart item.
 * @param options The options of the product.
 * @returns The selected options, or null when one can't be found again.
 */
export const getSelectedOptions = (
  properties: CartItemProperty[],
  options: ProductOption[]
): AddToCartOption[] | null => {
  const selected: AddToCartOption[] = [];

  const isComplete = options.every(({
    id, type, label, required, values = [],
  }) => {
    const text = properties.find(property => property.label === label)?.value;
    const value = type === OPTION_TYPE_SELECT
      ? values.find(entry => entry.label === text)?.id
      : text;

    if (value === undefined) {
      return type !== OPTION_TYPE_SELECT && !required;
    }

    selected.push({
      id,
      type,
      value,
    });
    return true;
  });

  return isComplete ? selected : null;
};

/**
 * Shows a notice.
 * @param toast The notice.
 */
const showToast = (toast: Record<string, unknown>) => {
  UIEvents.emit((ToastProvider as unknown as { ADD: string }).ADD, toast);
};

/**
 * Offers to undo a removal. Undoing waits for the removal, since the product would be deleted
 * again otherwise, and does nothing when the removal failed. A second tap on undo is ignored.
 * @param message The message of the notice.
 * @param request The running removal.
 * @param restore Brings back what was removed.
 */
const offerUndo = (message: string, request: Promise<CartResult>, restore: () => unknown) => {
  showToast({
    id: UNDO_TOAST_ID,
    message,
    actionLabel: 'common.undo',
    action: once(() => request.then((result) => {
      if (!messagesHaveErrors(result?.messages)) {
        restore();
      }
    }, () => undefined)),
  });
};

/**
 * Adds a removed product to the cart again. The options are also requested when the product is not
 * loaded yet, since it is unknown then whether it has any. The subscription id is also set for a
 * single purchase, as undefined, so that extensions don't choose a subscription for it.
 * @param cartItem The removed cart item.
 * @returns A redux thunk.
 */
const restoreProduct = (
  cartItem: CartItem
): AppThunk<Promise<void>> => async (dispatch, getState) => {
  const {
    product, quantity, fulfillment, subscription,
  } = cartItem;
  const { id: productId, properties } = product;
  let options: AddToCartOption[] | null = [];

  if (
    !getProductDataById(getState(), { productId })
    || hasProductOptions(getState(), { productId })
  ) {
    await dispatch(fetchProductOptions(productId)).catch(() => undefined);
    const productOptions: ProductOption[] | null = getRawProductOptions(getState(), { productId });
    options = productOptions && getSelectedOptions(properties ?? [], productOptions);
  }

  if (!options) {
    showToast({
      id: UNDO_FAILED_TOAST_ID,
      message: 'cart.undo_failed',
    });
    return;
  }

  dispatch(addProductsToCart([{
    productId,
    quantity,
    ...(options.length > 0 && { options }),
    ...(fulfillment?.location?.code && { fulfillment }),
    ...(subscription !== undefined && { subscriptionId: subscription?.id }),
  }])).catch(() => undefined);
};

/**
 * Removes a product from the cart and offers to undo it.
 * @param cartItemId The id of the cart item.
 * @returns A redux thunk that resolves with the pipeline result.
 */
export const removeCartProduct = (
  cartItemId: string
): AppThunk<Promise<CartResult>> => (dispatch, getState) => {
  const cartItem: CartItem | null = getCartItemById(getState(), { cartItemId });
  const request = dispatch(deleteProductsFromCart([cartItemId]));

  if (cartItem) {
    offerUndo('cart.item_removed', request, () => dispatch(restoreProduct(cartItem)));
  }

  return request;
};

/**
 * Removes a coupon from the cart and offers to redeem it again.
 * @param code The code of the coupon.
 * @param cartItemId The id of the cart item. Coupons in the totals don't have one.
 * @returns A redux thunk that resolves with the pipeline result.
 */
export const removeCartCoupon = (
  code: string,
  cartItemId = code
): AppThunk<Promise<CartResult>> => (dispatch) => {
  const request = dispatch(deleteCouponsFromCart([cartItemId]));

  offerUndo('cart.coupon_removed', request, () => (
    dispatch(addCouponsToCart([code])).catch(() => undefined)
  ));

  return request;
};
