import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { render, screen } from '@testing-library/react';
import MapPriceHint from './index';

jest.mock('@shopgate/engage/core', () => ({
  isBeta: () => true,
  useWidgetSettings: () => ({
    showHint: true,
    hint: 'price.map.hint',
  }),
  useWidgetStyles: () => ({}),
}));
jest.mock('@shopgate/engage/product', () => ({
  PRODUCT_MAP_PRICE: 'product.map-price',
}));
jest.mock('@shopgate/engage/components', () => ({
  I18n: { Text: ({ string }) => string },
  SurroundPortals: ({ children }) => children,
  TimeBoundary: jest.requireActual('@shopgate/engage/components/TimeBoundary').default,
  Typography: 'div',
}));

/**
 * @param {number} unitPrice The price of the product.
 */
const renderHint = (unitPrice) => {
  const store = createStore(() => ({
    product: {
      productsById: {
        product: {
          productData: {
            id: 'product',
            price: {
              unitPrice,
              mapPricing: {
                price: 20,
                startDate: '2000-01-01T00:00:00.000Z',
                endDate: '2999-01-01T00:00:00.000Z',
              },
            },
          },
        },
      },
    },
  }));

  render(<Provider store={store}><MapPriceHint productId="product" /></Provider>);
};

describe('<MapPriceHint />', () => {
  it('should show the hint when the product costs less than its MAP price', () => {
    renderHint(10);

    expect(screen.getByText('price.map.hint')).toBeInTheDocument();
  });

  it('should not show the hint when the product costs as much as its MAP price', () => {
    renderHint(20);

    expect(screen.queryByText('price.map.hint')).not.toBeInTheDocument();
  });
});
