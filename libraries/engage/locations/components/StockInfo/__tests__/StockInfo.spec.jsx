/* eslint-disable extra-rules/no-single-line-objects */
import { render, screen } from '@testing-library/react';
import { StockInfo } from '../StockInfo';

jest.mock('react-redux', () => ({
  connect: () => component => component,
}));
jest.mock('../../../selectors', () => ({
  makeGetLocationInventory: jest.fn(),
}));
jest.mock('../../../helpers/createOrder', () => jest.fn());
jest.mock('../../../../core', () => ({
  getThemeSettings: () => undefined,
}));
jest.mock('../../../../components', () => ({
  SurroundPortals: ({ children }) => children,
  Typography: ({ children }) => children,
  I18n: {
    Text: ({ string, params }) => [string, params.visibleInventory].filter(Boolean).join(' '),
  },
}));

const location = { name: 'Test Store' };

describe('<StockInfo />', () => {
  it('should show the stock of an available product', () => {
    render(<StockInfo location={location} inventory={{ isAvailable: true, visible: 11 }} />);

    expect(screen.getByText('locations.stock_info.availableInventory 11')).toBeInTheDocument();
  });

  it('should cap a high stock', () => {
    render(<StockInfo location={location} inventory={{ isAvailable: true, visible: 250 }} />);

    expect(screen.getByText('locations.stock_info.availableInventory 100+')).toBeInTheDocument();
  });

  it('should show that only a few products are left', () => {
    render(<StockInfo location={location} inventory={{ isAvailable: true, visible: 10 }} />);

    expect(screen.getByText('locations.stock_info.limitedAvailability 10')).toBeInTheDocument();
  });

  it('should show that a product is available when the store hides its stock', () => {
    render(<StockInfo location={location} inventory={{ isAvailable: true, visible: null }} />);

    expect(screen.getByText('locations.stock_info.available')).toBeInTheDocument();
  });

  it('should show that a product is not available even when there is stock', () => {
    render(<StockInfo location={location} inventory={{ isAvailable: false, visible: 5 }} />);

    expect(screen.getByText('locations.stock_info.notAvailable 5')).toBeInTheDocument();
  });

  it('should show that a store is coming soon when it has no inventory yet', () => {
    render(<StockInfo location={{ name: 'Test Store', isComingSoon: true }} />);

    expect(screen.getByText('locations.stock_info.comingSoon')).toBeInTheDocument();
  });

  it('should show nothing when the inventory is unknown', () => {
    const { container } = render(<StockInfo location={location} />);

    expect(container).toBeEmptyDOMElement();
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
