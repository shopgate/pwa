/* eslint-disable extra-rules/no-single-line-objects */
import { ACTION_POP, ACTION_PUSH } from '@virtuous/conductor';
import { ROUTE_WILL_ENTER } from '@shopgate/pwa-common/constants/ActionTypes';
import { mainSubject } from '@shopgate/pwa-common/store/middelwares/streams';
import { fetchPageConfig } from '@shopgate/pwa-common/actions/page';
import expireProductsByHash from '@shopgate/pwa-common-commerce/product/action-creators/expireProductsByHash';
import { getProductsResult } from '../../widgets/selectors';
import subscribe from './subscriptions';

jest.mock('@shopgate/pwa-common/actions/page', () => ({
  fetchPageConfig: jest.fn(pageId => ({ type: 'FETCH_PAGE', pageId })),
}));
jest.mock('@shopgate/pwa-common-commerce/product/action-creators/expireProductsByHash', () => (
  jest.fn(hash => ({ type: 'EXPIRE_PRODUCTS', hash }))
));
jest.mock('../../widgets/selectors', () => ({
  getProductsResult: jest.fn(),
}));

const state = {
  page: {
    summer_sale: {
      widgets: [
        { id: 'html', settings: { html: 'Sale' } },
        { id: 'products', settings: { queryType: 5, queryParams: 'shoes', sortOrder: 'relevance' } },
      ],
    },
  },
};

const dispatch = jest.fn();

/**
 * @param {string} historyAction The way the page was reached.
 */
const enterPage = (historyAction) => {
  mainSubject.next({
    action: {
      type: ROUTE_WILL_ENTER,
      historyAction,
      route: {
        pathname: '/page/summer_sale',
        params: { pageId: 'summer_sale' },
      },
    },
    dispatch,
    getState: () => state,
  });
};

describe('Page subscriptions', () => {
  beforeAll(() => {
    subscribe((stream$, callback) => stream$.subscribe(callback));
  });

  beforeEach(() => {
    jest.clearAllMocks();
    getProductsResult.mockReturnValue({
      hash: 'products-hash',
      expired: true,
    });
  });

  it('should load the page and expire outdated widget products when a page is opened', () => {
    enterPage(ACTION_PUSH);

    expect(dispatch.mock.calls).toEqual([
      [fetchPageConfig('summer_sale')],
      [expireProductsByHash('products-hash')],
    ]);
    expect(getProductsResult).toHaveBeenCalledWith(state, 5, {
      sort: 'relevance',
      value: 'shoes',
    }, 'products');
  });

  it('should keep widget products that are still valid', () => {
    getProductsResult.mockReturnValue({
      hash: 'products-hash',
      expired: false,
    });

    enterPage(ACTION_PUSH);

    expect(expireProductsByHash).not.toHaveBeenCalled();
  });

  it('should keep outdated widget products when the user goes back to the page', () => {
    enterPage(ACTION_POP);

    expect(expireProductsByHash).not.toHaveBeenCalled();
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
