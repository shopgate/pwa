import { ACTION_POP, ACTION_PUSH } from '@virtuous/conductor';
import { ROUTE_WILL_ENTER } from '@shopgate/pwa-common/constants/ActionTypes';
import { mainSubject } from '@shopgate/pwa-common/store/middelwares/streams';
import { bin2hex } from '@shopgate/pwa-common/helpers/data';
import { CATEGORY_PATTERN, ERROR_CATEGORY } from '../constants';
import subscribe from './index';

const mockHistoryPop = jest.fn();
const mockFetchCategory = jest.fn();
const mockFetchCategoryProducts = jest.fn();

jest.mock('@shopgate/engage/product', () => ({
  buildFetchCategoryProductsParams: () => ({ params: {} }),
  getProductsResult: () => ({}),
}));
jest.mock('@shopgate/engage/category/streams', () => {
  const { Observable } = jest.requireActual('rxjs');
  return { categoryProductsNeedUpdate$: Observable.never() };
});
jest.mock('@shopgate/pwa-common/actions/router', () => ({
  historyPop: () => () => mockHistoryPop(),
}));
jest.mock('../actions/fetchCategory', () => (...args) => () => mockFetchCategory(...args));
jest.mock('../actions/fetchCategoryProducts', () => (
  (...args) => () => mockFetchCategoryProducts(...args)
));

const route = {
  id: 'route-1',
  pattern: CATEGORY_PATTERN,
  params: { categoryId: bin2hex('women') },
  state: { filters: { color: ['red'] } },
};

/**
 * @param {Object} action The action to send through the streams.
 */
const emit = (action) => {
  mainSubject.next({
    action,
    dispatch: thunk => thunk(),
    getState: () => ({ router: { currentRoute: route } }),
  });
};

describe('Category subscriptions', () => {
  beforeAll(() => {
    subscribe((stream$, callback) => stream$.subscribe(callback));
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should load the category and its filtered products when a category is opened', () => {
    emit({
      type: ROUTE_WILL_ENTER,
      historyAction: ACTION_PUSH,
      route,
    });

    expect(mockFetchCategory).toHaveBeenCalledWith('women');
    expect(mockFetchCategoryProducts).toHaveBeenCalledWith({
      categoryId: 'women',
      filters: { color: ['red'] },
      offset: 0,
      params: {},
    });
  });

  it('should not load the category again when the user goes back to it', () => {
    emit({
      type: ROUTE_WILL_ENTER,
      historyAction: ACTION_POP,
      route,
    });

    expect(mockFetchCategory).not.toHaveBeenCalled();
    expect(mockFetchCategoryProducts).not.toHaveBeenCalled();
  });

  it('should leave the page when the opened category can not be loaded', () => {
    emit({
      type: ERROR_CATEGORY,
      categoryId: 'women',
    });

    expect(mockHistoryPop).toHaveBeenCalledTimes(1);
  });

  it('should stay on the page when another category can not be loaded', () => {
    emit({
      type: ERROR_CATEGORY,
      categoryId: 'men',
    });

    expect(mockHistoryPop).not.toHaveBeenCalled();
  });
});
