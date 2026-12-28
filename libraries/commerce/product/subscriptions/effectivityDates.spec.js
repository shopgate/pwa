import { UIEvents } from '@shopgate/pwa-core';
import { getThemeSettings } from '@shopgate/engage/core';
import { createMockStore } from '@shopgate/pwa-common/store';
import { routeWillEnter, routeWillLeave } from '@shopgate/pwa-common/action-creators/router';
import productNotAvailable from '../action-creators/productNotAvailable';
import expireProductById from '../action-creators/expireProductById';
import { ITEM_PATTERN, NOT_AVAILABLE_EFFECTIVITY_DATES } from '../constants';
import subscription from './index';

const mockHistoryPop = jest.fn();

jest.mock('@shopgate/engage/core', () => ({
  ...jest.requireActual('@shopgate/pwa-common/streams/router'),
  getThemeSettings: jest.fn(() => ({ effectivityDates: { accessExpired: false } })),
  historyPop: () => () => mockHistoryPop(),
}));
jest.mock('@shopgate/engage/account', () => ({}));
jest.mock('../streams', () => ({
  ...jest.requireActual('../streams'),
  productWillEnter$: jest.requireActual('rxjs/Observable').Observable.of(),
}));

const state = {
  product: {
    productsById: {
      SG1: {
        productData: {
          id: 'SG1',
          name: 'Jacket',
        },
      },
    },
    variantsByProductId: {},
  },
};

describe('Products with expired effectivity dates', () => {
  const reducer = jest.fn(() => state);
  const store = createMockStore(reducer, [subscription]);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should expire the products of a list when the user leaves it', () => {
    store.dispatch(routeWillEnter({ pattern: '/category/:categoryId' }));
    store.dispatch(productNotAvailable('SG1', NOT_AVAILABLE_EFFECTIVITY_DATES));
    store.dispatch(productNotAvailable('SG2', NOT_AVAILABLE_EFFECTIVITY_DATES));
    store.dispatch(routeWillLeave({ pattern: '/category/:categoryId' }));

    expect(mockHistoryPop).not.toHaveBeenCalled();
    expect(reducer).toHaveBeenCalledWith(state, expireProductById(['SG1', 'SG2'], true));
  });

  it('should leave the product page and inform the user when its product expires', () => {
    store.dispatch(routeWillEnter({
      pattern: ITEM_PATTERN,
      params: { productId: '534731' },
      state: { productId: 'SG1' },
    }));
    store.dispatch(productNotAvailable('SG1', NOT_AVAILABLE_EFFECTIVITY_DATES));

    expect(mockHistoryPop).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
      message: 'product.available.not_search_similar',
      messageParams: { name: 'Jacket' },
    }));
  });

  it('should keep the product page open when another product expires', () => {
    store.dispatch(routeWillEnter({
      pattern: ITEM_PATTERN,
      params: { productId: '534731' },
      state: { productId: 'SG1' },
    }));
    store.dispatch(productNotAvailable('SG2', NOT_AVAILABLE_EFFECTIVITY_DATES));

    expect(mockHistoryPop).not.toHaveBeenCalled();
    expect(UIEvents.emit).not.toHaveBeenCalled();
  });

  it('should keep the product page open when the shop gives access to expired products', () => {
    getThemeSettings.mockReturnValueOnce({ effectivityDates: { accessExpired: true } });
    store.dispatch(routeWillEnter({
      pattern: ITEM_PATTERN,
      params: { productId: '534731' },
      state: { productId: 'SG1' },
    }));
    store.dispatch(productNotAvailable('SG1', NOT_AVAILABLE_EFFECTIVITY_DATES));

    expect(getThemeSettings).toHaveBeenCalledTimes(1);
    expect(mockHistoryPop).not.toHaveBeenCalled();
    expect(UIEvents.emit).not.toHaveBeenCalled();
  });
});
