import { event } from '@shopgate/engage/core/classes';
import { appDidStart$ } from '@shopgate/pwa-common/streams/app';
import { checkoutSuccess$ } from '@shopgate/engage/checkout/streams';
import getCart from '../selectors/cart';
import * as helpers from '../helpers';
import subscription from './checkout';

jest.mock('../selectors/cart', () => state => state);

jest.mock('@shopgate/pwa-core/commands/registerEvents', () => jest.fn());

describe('Checkout subscriptions', () => {
  const subscribe = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    subscription(subscribe);
  });

  describe('checkoutDidEnter$', () => {
    let callback;

    beforeEach(() => {
      [[, callback]] = subscribe.mock.calls;
    });

    it('should call the expected commands', () => {
      const trackSpy = jest.spyOn(helpers, 'track');
      /**
       * Mocked getState function.
       * @return {Object}
       */
      const getState = () => ({ mocked: 'state' });

      callback({ getState });
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith(
        'initiatedCheckout',
        { cart: getCart(getState()) },
        getState()
      );
    });
  });

  describe('appDidStart$', () => {
    let stream;
    let callback;

    beforeEach(() => {
      [, [stream, callback]] = subscribe.mock.calls;
    });

    afterEach(() => {
      event.removeAllListeners('checkoutSuccess');
    });

    it('should track a purchase when the app reports a successful checkout', () => {
      const trackSpy = jest.spyOn(helpers, 'track');
      const order = {
        number: '1000',
        amount: { gross: '20.00' },
      };

      callback({ getState: () => ({ mocked: 'state' }) });
      event.call('checkoutSuccess', [{ order }]);

      expect(stream).toBe(appDidStart$);
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith(
        'purchase',
        {
          order,
          meta: { source: 'web_PWA' },
        },
        { mocked: 'state' }
      );
    });
  });

  describe('checkoutSuccess$', () => {
    let stream;
    let callback;

    beforeEach(() => {
      [,, [stream, callback]] = subscribe.mock.calls;
    });

    it('should track a purchase when the native checkout succeeded', () => {
      const trackSpy = jest.spyOn(helpers, 'track');

      callback({
        action: {
          order: {
            orderNumber: '1000',
            total: 20,
            taxAmount: 4,
            shippingTotal: 5,
            currencyCode: 'EUR',
          },
        },
        getState: () => ({ mocked: 'state' }),
      });

      expect(stream).toBe(checkoutSuccess$);
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith(
        'purchase',
        expect.objectContaining({
          order: expect.objectContaining({
            number: '1000',
            amount: {
              currency: 'EUR',
              gross: '20.00',
              net: '16.00',
              tax: '4.00',
            },
          }),
          meta: { source: 'app_PWA' },
        }),
        { mocked: 'state' }
      );
    });
  });
});
