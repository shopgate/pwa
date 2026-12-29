import { cartReceived$ } from '@shopgate/pwa-common-commerce/cart/streams';
import { setFreeShippingBarProgress } from './actions';
import { getFreeShipping, getShownFreeShippingProgress } from './selectors';
import subscription from './subscriptions';

jest.mock('@shopgate/pwa-common-commerce/cart/streams', () => ({ cartReceived$: {} }));
jest.mock('./selectors', () => ({
  getFreeShipping: jest.fn(),
  getShownFreeShippingProgress: jest.fn(),
}));

describe('free shipping bar subscription', () => {
  const dispatch = jest.fn();

  const receiveCart = (progress: number | null, shownProgress: number) => {
    (getFreeShipping as unknown as jest.Mock).mockReturnValue(
      progress === null ? null : { progress }
    );
    (getShownFreeShippingProgress as jest.Mock).mockReturnValue(shownProgress);

    const subscribe = jest.fn();
    subscription(subscribe);
    const [stream, callback] = subscribe.mock.calls[0];
    expect(stream).toBe(cartReceived$);
    callback({
      dispatch,
      getState: jest.fn(),
    });
  };

  beforeEach(() => {
    dispatch.mockClear();
  });

  it('lowers the stored progress when the cart is empty after an order', () => {
    receiveCart(0, 100);
    expect(dispatch).toHaveBeenCalledWith(setFreeShippingBarProgress(0));
  });

  it('keeps the stored progress when the amount is reached outside the cart', () => {
    receiveCart(100, 60);
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('keeps the stored progress while the settings are not loaded', () => {
    receiveCart(null, 100);
    expect(dispatch).not.toHaveBeenCalled();
  });
});
