import { UIEvents } from '@shopgate/pwa-core';
import { getCurrentRoute } from '@shopgate/pwa-common/selectors/router';
import { LoadingProvider } from '@shopgate/pwa-common/providers';
import { createMockStore } from '@shopgate/pwa-common/store';
import requestSubmitReview from '@shopgate/pwa-common-commerce/reviews/action-creators/requestSubmitReview';
import receiveSubmitReview from '@shopgate/pwa-common-commerce/reviews/action-creators/receiveSubmitReview';
import errorSubmitReview from '@shopgate/pwa-common-commerce/reviews/action-creators/errorSubmitReview';
import fetchUserReview from '@shopgate/pwa-common-commerce/reviews/actions/fetchUserReview';
import { bin2hex } from '@shopgate/engage/core/helpers';
import { writeReviewRouteWillEnter$ } from './streams';
import subscriber from './subscriptions';

const store = createMockStore(() => { }, subscriber);
const mockHistoryPop = jest.fn();

jest.mock('@shopgate/engage/core', () => ({
  persistedReducers: {
    set: jest.fn(),
  },
  configuration: {
    set: jest.fn(),
  },
}));

jest.mock('@shopgate/pwa-common-commerce/reviews/actions/fetchUserReview', () => jest.fn(() => 'fetchUserReview'));

jest.mock('@shopgate/pwa-common/actions/router', () => ({
  historyPop: () => () => mockHistoryPop(),
}));

jest.mock('@shopgate/pwa-common/selectors/router', () => ({
  getCurrentRoute: jest.fn(),
}));

describe('WriteReview Subscriptions', () => {
  const pathname = '/some/path';

  beforeAll(() => {
    getCurrentRoute.mockReturnValue({
      pathname,
    });

    jest.spyOn(LoadingProvider, 'setLoading');
    jest.spyOn(LoadingProvider, 'unsetLoading');
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should subscribe to when reviews were requested', () => {
    store.dispatch(requestSubmitReview({ productId: 123 }));
    expect(LoadingProvider.setLoading).toHaveBeenCalledWith(pathname);
  });

  it('should leave the page with a message when the review was submitted', () => {
    store.dispatch(receiveSubmitReview({ productId: 123 }));

    expect(LoadingProvider.unsetLoading).toHaveBeenCalledWith(pathname);
    expect(mockHistoryPop).toHaveBeenCalledTimes(1);
    expect(UIEvents.emit).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
      message: 'reviews.success_message',
    }));
  });

  it('should stay on the page when the review could not be submitted', () => {
    store.dispatch(errorSubmitReview(123));

    expect(LoadingProvider.unsetLoading).toHaveBeenCalledWith(pathname);
    expect(mockHistoryPop).not.toHaveBeenCalled();
  });

  describe('own review', () => {
    const subscribe = jest.fn();
    const dispatch = jest.fn();
    let writeReviewRouteCallback;

    /**
     * @param {boolean} isLoggedIn Whether the user is logged in.
     * @returns {Object}
     */
    const createParams = isLoggedIn => ({
      action: {
        route: {
          params: {
            productId: bin2hex('foo'),
          },
        },
      },
      dispatch,
      getState: () => ({
        user: {
          login: {
            isLoggedIn,
          },
        },
      }),
    });

    beforeEach(() => {
      subscriber(subscribe);
      [[, writeReviewRouteCallback]] = subscribe.mock.calls
        .filter(([stream]) => stream === writeReviewRouteWillEnter$);
    });

    it('should fetch the own review for a logged in user', () => {
      writeReviewRouteCallback(createParams(true));

      expect(fetchUserReview).toHaveBeenCalledWith('foo');
      expect(dispatch).toHaveBeenCalledWith('fetchUserReview');
    });

    it('should not fetch the own review for a guest', () => {
      writeReviewRouteCallback(createParams(false));

      expect(fetchUserReview).not.toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    });
  });
});
