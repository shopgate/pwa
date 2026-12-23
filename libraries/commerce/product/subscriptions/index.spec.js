/* eslint-disable extra-rules/no-single-line-objects */
import { ENOTFOUND } from '@shopgate/pwa-core';
import showModal from '@shopgate/pwa-common/actions/modal/showModal';
import { historyPop } from '@shopgate/engage/core';
import expireProductById from '../action-creators/expireProductById';
import subscription from './index';
import errorProduct from '../action-creators/errorProduct';
import fetchProductsById from '../actions/fetchProductsById';
import fetchProduct from '../actions/fetchProduct';
import fetchProductImages from '../actions/fetchProductImages';
import fetchProductVariants from '../actions/fetchProductVariants';
import { fetchProductsRequested$, galleryWillEnter$, productRelationsReceived$ } from '../streams';
import { checkoutSucceeded$ } from '../../checkout/streams';

jest.mock('@shopgate/pwa-common/actions/modal/showModal', () => (
  jest.fn(params => ({ type: 'SHOW_MODAL', params }))
));
jest.mock('@shopgate/engage/core', () => ({
  historyPop: jest.fn(() => ({ type: 'HISTORY_POP' })),
}));
jest.mock('../actions/fetchProductsById', () => (
  jest.fn(productIds => ({ type: 'FETCH_PRODUCTS', productIds }))
));
jest.mock('../actions/fetchProductImages', () => (
  jest.fn(productId => ({ type: 'FETCH_IMAGES', productId }))
));
jest.mock('../actions/fetchProductVariants', () => (
  jest.fn(productId => ({ type: 'FETCH_VARIANTS', productId }))
));
jest.mock('../actions/fetchProduct', () => (
  jest.fn(productId => ({ type: 'FETCH_PRODUCT', productId }))
));
jest.mock('@shopgate/engage/account', () => ({}));

describe('Product subscription', () => {
  const subscribe = jest.fn();
  const getState = jest.fn();
  const dispatch = jest.fn().mockResolvedValue();

  beforeAll(() => {
    subscription(subscribe);
  });

  beforeEach(() => {
    dispatch.mockClear();
  });

  describe('fetchPDPData$', () => {
    let callback;
    const action = { route: { params: { productId: '31333337' }, state: {} } };

    beforeAll(() => {
      ([[, callback]] = subscribe.mock.calls);
    });

    beforeEach(() => {
      fetchProductVariants.mockClear();
    });

    it('should fetch the variants right away when the product is known to have variants', () => {
      getState.mockReturnValueOnce({
        product: {
          productsById: {
            1337: { productData: { id: '1337', active: true, flags: { hasVariants: true } } },
          },
        },
      });

      callback({ dispatch, getState, action });

      expect(dispatch).toHaveBeenCalledWith(fetchProductVariants('1337'));
    });

    it('should load the product but not yet its variants when it is unknown', () => {
      getState.mockReturnValueOnce({ product: { productsById: {} } });

      callback({ dispatch, getState, action });

      expect(dispatch).toHaveBeenCalledWith(fetchProduct('1337'));
      expect(fetchProductVariants).not.toHaveBeenCalled();
    });
  });

  describe('galleryWillEnter$', () => {
    let galleryWillEnter$Subscription;
    beforeAll(() => {
      ([, galleryWillEnter$Subscription] = subscribe.mock.calls);
    });

    it('should dispatch fetchProductImages when called', () => {
      const [stream, callback] = galleryWillEnter$Subscription;
      expect(stream === galleryWillEnter$).toBe(true);

      const action = {
        route: {
          params: {
            productId: '31333337',
          },
        },
      };

      callback({
        dispatch,
        action,
      });

      expect(dispatch).toHaveBeenCalledWith(fetchProductImages('1337'));
    });
  });

  describe('productRelationsReceived$', () => {
    let productRelationsReceived$Subscription;
    beforeAll(() => {
      ([, , , , , productRelationsReceived$Subscription] = subscribe.mock.calls);
    });

    it('should dispatch fetchProductsById when called', () => {
      const [stream, callback] = productRelationsReceived$Subscription;
      expect(stream === productRelationsReceived$).toBe(true);

      const result = ['productId'];
      const hash = 'hash';
      const action = { hash };
      getState.mockReturnValueOnce({
        product: {
          productRelationsByHash: {
            [hash]: {
              productIds: result,
            },
          },
        },
      });
      callback({
        dispatch,
        getState,
        action,
      });
      expect(dispatch).toHaveBeenCalledWith(fetchProductsById(result));
    });
  });

  describe('checkoutSucceeded$', () => {
    it('should expire and refetch the ordered products', () => {
      const [, callback] = subscribe.mock.calls.find(([stream]) => stream === checkoutSucceeded$);

      callback({
        dispatch,
        action: { products: [{ product: { id: 'SG1' } }, { product: { id: 'SG2' } }] },
      });

      expect(dispatch).toHaveBeenCalledWith(expireProductById('SG1'));
      expect(dispatch).toHaveBeenCalledWith(expireProductById('SG2'));
      expect(dispatch).toHaveBeenCalledWith(fetchProductsById(['SG1', 'SG2']));
    });
  });

  describe('fetchProductsRequested$', () => {
    it('should fetch the requested products', () => {
      const [, callback] = subscribe.mock.calls
        .find(([stream]) => stream === fetchProductsRequested$);

      callback({ dispatch, action: { productId: ['SG3', 'SG4'] } });

      expect(dispatch).toHaveBeenCalledWith(fetchProductsById(['SG3', 'SG4']));
    });
  });

  describe('visibleProductNotFound$ subscription', () => {
    let visibleProductNotFound$Subscription;
    let subscriptionThunk;
    beforeAll(() => {
      ([, , , , visibleProductNotFound$Subscription] = subscribe.mock.calls);
      ([, subscriptionThunk] = visibleProductNotFound$Subscription);
    });

    it('should show modal with product name', () => {
      subscriptionThunk([
        { dispatch, action: errorProduct('SG100', ENOTFOUND) },
        { dispatch, action: { productData: { id: 'SG100', name: 'SG100 name' } } },
      ]);

      expect(dispatch).toHaveBeenCalledWith(showModal({
        confirm: null,
        dismiss: 'modal.ok',
        title: 'modal.title_error',
        message: 'product.no_more_found',
        params: {
          name: 'SG100 name',
        },
      }));
      expect(dispatch).toHaveBeenCalledWith(historyPop());
      expect(dispatch).toHaveBeenCalledWith(expireProductById('SG100'));
    });

    it('should show modal with product id', () => {
      subscriptionThunk([
        { dispatch, action: errorProduct('SG100', ENOTFOUND) },
        { dispatch, action: { productData: { id: 'SG200', name: 'SG200 name' } } },
      ]);

      expect(dispatch).toHaveBeenCalledWith(showModal({
        confirm: null,
        dismiss: 'modal.ok',
        title: 'modal.title_error',
        message: 'product.no_more_found',
        params: {
          name: 'SG100',
        },
      }));
    });
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
