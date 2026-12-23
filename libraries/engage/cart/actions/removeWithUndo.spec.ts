import { UIEvents } from '@shopgate/pwa-core';
import { getProductDataById } from '@shopgate/engage/product/selectors/product';
import addCouponsToCart from '@shopgate/pwa-common-commerce/cart/actions/addCouponsToCart';
import addProductsToCart from '@shopgate/pwa-common-commerce/cart/actions/addProductsToCart';
import deleteCouponsFromCart from '@shopgate/pwa-common-commerce/cart/actions/deleteCouponsFromCart';
import deleteProductsFromCart from '@shopgate/pwa-common-commerce/cart/actions/deleteProductsFromCart';
import { getCartItemById } from '@shopgate/pwa-common-commerce/cart/selectors';
import { getRawProductOptions, hasProductOptions } from '@shopgate/pwa-common-commerce/product/selectors/options';
import { getSelectedOptions, removeCartCoupon, removeCartProduct } from './removeWithUndo';

jest.mock('@shopgate/pwa-core', () => ({ UIEvents: { emit: jest.fn() } }));
jest.mock('@shopgate/engage/product/selectors/product', () => ({ getProductDataById: jest.fn() }));
jest.mock('@shopgate/pwa-common/providers', () => ({ ToastProvider: { ADD: 'toast_add' } }));
jest.mock('@shopgate/pwa-common-commerce/cart/helpers', () => ({
  messagesHaveErrors: (messages: { type: string }[] = []) => messages.some(({ type }) => type === 'error'),
}));
jest.mock('@shopgate/pwa-common-commerce/cart/selectors', () => ({ getCartItemById: jest.fn() }));
jest.mock('@shopgate/pwa-common-commerce/product/selectors/options', () => ({
  getRawProductOptions: jest.fn(),
  hasProductOptions: jest.fn(),
}));
jest.mock('@shopgate/pwa-common-commerce/product/actions/fetchProductOptions', () => jest.fn(() => Promise.resolve()));
jest.mock('@shopgate/pwa-common-commerce/cart/actions/addCouponsToCart', () => jest.fn(() => Promise.resolve({})));
jest.mock('@shopgate/pwa-common-commerce/cart/actions/addProductsToCart', () => jest.fn(() => Promise.resolve({})));
jest.mock('@shopgate/pwa-common-commerce/cart/actions/deleteCouponsFromCart', () => jest.fn(() => Promise.resolve({})));
jest.mock('@shopgate/pwa-common-commerce/cart/actions/deleteProductsFromCart', () => jest.fn(() => Promise.resolve({})));

/**
 * Runs thunks and passes everything else through, since the mocked actions return their result.
 * @param action The dispatched action.
 * @returns The result.
 */
const dispatch = (action: unknown): unknown => (
  typeof action === 'function' ? action(dispatch, () => ({})) : action
);

/**
 * Runs the action of the last notice.
 */
const undo = async () => {
  const [, toast] = (UIEvents.emit as jest.Mock).mock.calls.pop();
  await toast.action();
  await new Promise((resolve) => { setTimeout(resolve, 0); });
};

const cartItem = {
  quantity: 3,
  product: {
    id: 'shirt',
    properties: [{
      label: 'Size',
      value: 'Large',
    }],
  },
};

describe('removeWithUndo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getCartItemById as unknown as jest.Mock).mockReturnValue(cartItem);
    (getProductDataById as unknown as jest.Mock).mockReturnValue({ id: 'shirt' });
    (hasProductOptions as unknown as jest.Mock).mockReturnValue(false);
  });

  it('should remove a product and offer to undo it', () => {
    dispatch(removeCartProduct('item-1'));

    expect(deleteProductsFromCart).toHaveBeenCalledWith(['item-1']);
    expect(UIEvents.emit).toHaveBeenCalledWith('toast_add', expect.objectContaining({
      message: 'cart.item_removed',
      actionLabel: 'common.undo',
    }));
  });

  it('should bring back the quantity', async () => {
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).toHaveBeenCalledWith([{
      productId: 'shirt',
      quantity: 3,
    }]);
  });

  it('should bring back the product only once when undo is tapped twice', async () => {
    dispatch(removeCartProduct('item-1'));
    const [, toast] = (UIEvents.emit as jest.Mock).mock.calls[0];
    toast.action();
    await undo();

    expect(addProductsToCart).toHaveBeenCalledTimes(1);
  });

  it('should bring back the selected store', async () => {
    const fulfillment = {
      method: 'ROPIS',
      location: {
        code: 'store-1',
        name: 'Store 1',
      },
    };
    (getCartItemById as unknown as jest.Mock).mockReturnValue({
      ...cartItem,
      fulfillment,
    });
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).toHaveBeenCalledWith([{
      productId: 'shirt',
      quantity: 3,
      fulfillment,
    }]);
  });

  it('should bring back a subscription', async () => {
    (getCartItemById as unknown as jest.Mock).mockReturnValue({
      ...cartItem,
      subscription: {
        id: 'plan-1',
        name: 'Every month',
      },
    });
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).toHaveBeenCalledWith([{
      productId: 'shirt',
      quantity: 3,
      subscriptionId: 'plan-1',
    }]);
  });

  it('should tell extensions that the product was not a subscription', async () => {
    (getCartItemById as unknown as jest.Mock).mockReturnValue({
      ...cartItem,
      subscription: null,
    });
    dispatch(removeCartProduct('item-1'));
    await undo();

    const [[[product]]] = (addProductsToCart as unknown as jest.Mock).mock.calls;
    expect(product).toHaveProperty('subscriptionId', undefined);
  });

  it('should bring back the selected options', async () => {
    (hasProductOptions as unknown as jest.Mock).mockReturnValue(true);
    (getRawProductOptions as unknown as jest.Mock).mockReturnValue([{
      id: 'size',
      label: 'Size',
      type: 'select',
      values: [{
        id: 'l',
        label: 'Large',
      }],
    }]);
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).toHaveBeenCalledWith([{
      productId: 'shirt',
      quantity: 3,
      options: [{
        id: 'size',
        type: 'select',
        value: 'l',
      }],
    }]);
  });

  it('should bring back the selected options when the product is not loaded yet', async () => {
    (getProductDataById as unknown as jest.Mock).mockReturnValue(undefined);
    (getRawProductOptions as unknown as jest.Mock).mockReturnValue([{
      id: 'size',
      label: 'Size',
      type: 'select',
      values: [{
        id: 'l',
        label: 'Large',
      }],
    }]);
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).toHaveBeenCalledWith([expect.objectContaining({
      options: [{
        id: 'size',
        type: 'select',
        value: 'l',
      }],
    })]);
  });

  it('should show a message when the options can not be found again', async () => {
    (hasProductOptions as unknown as jest.Mock).mockReturnValue(true);
    (getRawProductOptions as unknown as jest.Mock).mockReturnValue(null);
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).not.toHaveBeenCalled();
    expect(UIEvents.emit).toHaveBeenLastCalledWith('toast_add', expect.objectContaining({
      message: 'cart.undo_failed',
    }));
  });

  it('should not add the product again when it could not be removed', async () => {
    (deleteProductsFromCart as unknown as jest.Mock).mockReturnValueOnce(
      Promise.resolve({ messages: [{ type: 'error' }] })
    );
    dispatch(removeCartProduct('item-1'));
    await undo();

    expect(addProductsToCart).not.toHaveBeenCalled();
  });

  it('should redeem a removed coupon again without using the coupon field for errors', async () => {
    dispatch(removeCartCoupon('WINTER10', 'coupon-1'));
    await undo();

    expect(deleteCouponsFromCart).toHaveBeenCalledWith(['coupon-1']);
    expect(addCouponsToCart).toHaveBeenCalledWith(['WINTER10']);
  });

  it('should redeem a coupon from the totals again', async () => {
    dispatch(removeCartCoupon('WINTER10'));
    await undo();

    expect(deleteCouponsFromCart).toHaveBeenCalledWith(['WINTER10']);
    expect(addCouponsToCart).toHaveBeenCalledWith(['WINTER10']);
  });
});

describe('getSelectedOptions()', () => {
  const options = [
    {
      id: 'size',
      label: 'Size',
      type: 'select',
      values: [{
        id: 's',
        label: 'Small',
      }, {
        id: 'l',
        label: 'Large',
      }],
    },
    {
      id: 'engraving',
      label: 'Engraving',
      type: 'text',
    },
  ];

  it('should find the ids of the selected options', () => {
    expect(getSelectedOptions([
      {
        label: 'Size',
        value: 'Large',
      },
      {
        label: 'Engraving',
        value: 'Hello',
      },
    ], options)).toEqual([
      {
        id: 'size',
        type: 'select',
        value: 'l',
      },
      {
        id: 'engraving',
        type: 'text',
        value: 'Hello',
      },
    ]);
  });

  it('should leave out an optional text that was not entered', () => {
    expect(getSelectedOptions([{
      label: 'Size',
      value: 'Small',
    }], options)).toEqual([
      {
        id: 'size',
        type: 'select',
        value: 's',
      },
    ]);
  });

  it('should return null when a selected value does not exist anymore', () => {
    expect(getSelectedOptions([{
      label: 'Size',
      value: 'Medium',
    }], options)).toBeNull();
  });
});
