import { receivedVisibleProduct$ } from '@shopgate/engage/product/streams';
import { addRecentlyViewedProduct } from '../action-creators';
import subscription from './index';

jest.mock('@shopgate/engage/product/streams', () => ({ receivedVisibleProduct$: {} }));

describe('recently viewed products subscription', () => {
  it.each([
    ['base', null],
    ['variant', 'base'],
  ])('adds the base product of the opened product %p', (id, baseProductId) => {
    const subscribe = jest.fn();
    const dispatch = jest.fn();
    subscription(subscribe);
    const [stream, callback] = subscribe.mock.calls[0];

    callback({
      action: {
        productData: {
          id,
          baseProductId,
        },
      },
      dispatch,
    });

    expect(stream).toBe(receivedVisibleProduct$);
    expect(dispatch).toHaveBeenCalledWith(addRecentlyViewedProduct('base'));
  });
});
