import { fireEvent, render, screen } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
import { WidgetContext } from '@shopgate/engage/page/components/Widgets';
import { useWidgetProducts } from './index';

jest.mock('react-redux', () => ({
  useDispatch: jest.fn(),
  useSelector: jest.fn(),
}));
jest.mock('@shopgate/engage/page/components/Widgets', () => ({
  WidgetContext: jest.requireActual('react').createContext({
    code: 'widget-1',
    isPreview: false,
  }),
}));
jest.mock('@shopgate/engage/product', () => ({ fetchProductsByQuery: jest.fn() }));
jest.mock('../selectors', () => ({ makeGetWidgetProducts: jest.fn() }));

const mockUseRecentlyViewedProducts = jest.fn();
jest.mock('@shopgate/engage/recently-viewed-products/hooks', () => ({
  useRecentlyViewedProducts: (options: unknown) => mockUseRecentlyViewedProducts(options),
}));

const Consumer = () => {
  const { isLoading } = useWidgetProducts({
    type: 'searchTerm',
    value: 'shirt',
  });

  return <span>{isLoading ? 'loading' : 'done'}</span>;
};

const RecentlyViewedConsumer = () => {
  const {
    fetchNext, hasNext, isLoading, results, totalResultCount,
  } = useWidgetProducts({
    type: 'recentlyViewed',
    value: '',
    limit: 2,
  });

  return (
    <>
      <p>{(results as { id: string }[]).map(({ id }) => id).join(' ')}</p>
      {isLoading && <p>{`loading ${totalResultCount}`}</p>}
      {hasNext && <button type="button" onClick={fetchNext}>more</button>}
    </>
  );
};

describe('useWidgetProducts', () => {
  beforeEach(() => {
    mockUseRecentlyViewedProducts.mockReturnValue({
      productIds: [],
      products: [],
      isLoading: false,
    });
    (useSelector as jest.Mock).mockReturnValue({
      products: [],
      totalProductCount: 0,
      isFetching: false,
    });
  });

  it('is loading while the products request is pending', () => {
    (useDispatch as jest.Mock).mockReturnValue(() => new Promise(jest.fn()));
    render(<Consumer />);

    expect(screen.getByText('loading')).toBeInTheDocument();
  });

  it('stops loading when the products request fails', async () => {
    (useDispatch as jest.Mock).mockReturnValue(() => Promise.reject(new Error('timeout')));
    render(<Consumer />);

    expect(await screen.findByText('done')).toBeInTheDocument();
  });

  it('does not load the recently viewed products for another source', () => {
    (useDispatch as jest.Mock).mockReturnValue(() => new Promise(jest.fn()));
    render(<Consumer />);

    expect(mockUseRecentlyViewedProducts).toHaveBeenCalledWith({ enabled: false });
  });

  it('shows the recently viewed products page by page without a request', () => {
    const dispatch = jest.fn();
    (useDispatch as jest.Mock).mockReturnValue(dispatch);
    mockUseRecentlyViewedProducts.mockReturnValue({
      products: [{ id: 'third' }, { id: 'second' }, { id: 'first' }],
      isLoading: false,
    });
    render(<RecentlyViewedConsumer />);

    expect(screen.getByText('third second')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'more' }));

    expect(screen.getByText('third second first')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'more' })).not.toBeInTheDocument();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('knows the number of recently viewed products while they load', () => {
    mockUseRecentlyViewedProducts.mockReturnValue({
      productIds: ['b', 'a'],
      products: [],
      isLoading: true,
    });
    render(<RecentlyViewedConsumer />);

    expect(screen.getByText('loading 2')).toBeInTheDocument();
  });

  it('keeps loading in the preview when no products were viewed', () => {
    render(
      <WidgetContext.Provider value={{ isPreview: true } as never}>
        <RecentlyViewedConsumer />
      </WidgetContext.Provider>
    );

    expect(screen.getByText('loading 0')).toBeInTheDocument();
  });
});
