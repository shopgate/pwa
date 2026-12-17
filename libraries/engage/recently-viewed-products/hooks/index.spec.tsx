import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import product from '@shopgate/pwa-common-commerce/product/reducers';
import locations from '@shopgate/engage/locations/reducers';
import { useRecentlyViewedProducts } from './index';

const mockRequest = jest.fn();

jest.mock('@shopgate/pwa-core/classes/PipelineRequest', () => ({
  __esModule: true,
  default: class {
    setInput() { return this; }

    // eslint-disable-next-line class-methods-use-this
    dispatch() { return mockRequest(); }
  },
}));

const recentlyViewed = { productIds: ['b', 'a'] };

const Consumer = () => {
  const { isLoading, products } = useRecentlyViewedProducts();

  return <p>{isLoading ? 'loading' : `products: ${products.map(({ id }) => id).join(' ')}`}</p>;
};

const setup = () => render(
  <Provider
    store={createStore(combineReducers({
      product,
      locations,
      recentlyViewedProducts: () => recentlyViewed,
    } as never), applyMiddleware(thunk))}
  >
    <Consumer />
    <Consumer />
  </Provider>
);

describe('useRecentlyViewedProducts', () => {
  it('loads until the shared request of all places is done', async () => {
    let respond: (response: unknown) => void = jest.fn();
    mockRequest.mockReturnValue(new Promise((resolve) => { respond = resolve; }));
    setup();
    await act(() => Promise.resolve());

    expect(screen.getAllByText('loading')).toHaveLength(2);
    expect(mockRequest).toHaveBeenCalledTimes(1);

    await act(async () => respond({
      products: [{ id: 'a' }],
      totalProductCount: 1,
    }));

    expect(screen.getAllByText('products: a')).toHaveLength(2);
  });

  it('stops loading when the request fails', async () => {
    mockRequest.mockReturnValue(Promise.reject(new Error('offline')));
    setup();

    expect(await screen.findAllByText('products:')).toHaveLength(2);
  });
});
