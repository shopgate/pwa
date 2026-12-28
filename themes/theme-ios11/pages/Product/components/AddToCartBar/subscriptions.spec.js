import { UIEvents } from '@shopgate/pwa-core';
import { createMockStore } from '@shopgate/pwa-common/store';
import { routeDidEnter } from '@shopgate/pwa-common/action-creators/router';
import { ITEM_PATTERN } from '@shopgate/pwa-common-commerce/product/constants';
import addProductsToCart from '@shopgate/pwa-common-commerce/cart/action-creators/addProductsToCart';
import errorAddProductsToCart from '@shopgate/pwa-common-commerce/cart/action-creators/errorAddProductsToCart';
import { showAddToCartBar, hideAddToCartBar } from './action-creators';
import subscriber from './subscriptions';

const store = createMockStore(() => {}, subscriber);

describe('AddToCartBar subscriptions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should raise the count by the quantities that are added to the cart', () => {
    store.dispatch(addProductsToCart([{ quantity: 2 }, { quantity: 1 }]));

    expect(UIEvents.emit).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith('INCREMENT_ACTION_COUNT', 3);
  });

  it('should lower the count by the quantities that could not be added to the cart', () => {
    store.dispatch(errorAddProductsToCart([{ quantity: 2 }, { quantity: 1 }]));

    expect(UIEvents.emit).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith('DECREMENT_ACTION_COUNT', 3);
  });

  it('should reset the count when a product page is entered', () => {
    store.dispatch(routeDidEnter({ pattern: ITEM_PATTERN }));

    expect(UIEvents.emit).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith('RESET_ACTION_COUNT');
  });

  it('should show the bar', () => {
    store.dispatch(showAddToCartBar());

    expect(UIEvents.emit).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith('SHOW_ADD_TO_CART_BAR');
  });

  it('should hide the bar', () => {
    store.dispatch(hideAddToCartBar());

    expect(UIEvents.emit).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith('HIDE_ADD_TO_CART_BAR');
  });
});
