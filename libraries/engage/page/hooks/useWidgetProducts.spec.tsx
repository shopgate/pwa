import { render, screen } from '@testing-library/react';
import { useDispatch, useSelector } from 'react-redux';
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

const Consumer = () => {
  const { isLoading } = useWidgetProducts({
    type: 'searchTerm',
    value: 'shirt',
  });

  return <span>{isLoading ? 'loading' : 'done'}</span>;
};

describe('useWidgetProducts', () => {
  beforeEach(() => {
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
});
