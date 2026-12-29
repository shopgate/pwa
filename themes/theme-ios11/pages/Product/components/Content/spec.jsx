import { render, act, screen } from '@testing-library/react';
import { ProductContext } from '@shopgate/engage/product/contexts';
import Content from './index';

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: selector => selector({}),
}));
jest.mock('@shopgate/engage/a11y', () => ({
  Section: ({ children }) => children,
}));
jest.mock('@shopgate/engage/reviews', () => ({
  ReviewsPreview: () => null,
}));
jest.mock('@shopgate/engage/product/components', () => ({
  ProductProperties: () => null,
  RelationsSlider: () => null,
  Description: () => null,
  UnitQuantityPickerWithSection: () => null,
  OrderQuantityHint: () => null,
  Options: () => null,
  Characteristics: () => null,
}));
jest.mock('@shopgate/engage/product/contexts', () => ({
  ProductContext: {
    Provider: jest.fn(({ children }) => children),
  },
}));
jest.mock('@shopgate/engage/product');
jest.mock('@shopgate/engage/recently-viewed-products', () => ({
  // eslint-disable-next-line react/prop-types
  RecentlyViewedProducts: ({ area, excludedProductId }) => <p>{`${area} without ${excludedProductId}`}</p>,
}));
jest.mock('@shopgate/engage/locations', () => ({
  FulfillmentSelector: () => null,
  FulfillmentSheet: () => null,
  FulfillmentPathSelector: () => null,
}));
jest.mock('@shopgate/engage/components');
jest.mock('@shopgate/pwa-core', () => ({
  Conditioner: jest.fn(),
  hasSGJavaScriptBridge: jest.fn().mockReturnValue(false),
}));

jest.mock('@shopgate/pwa-ui-shared/TaxDisclaimer', () => () => null);

jest.mock('../Media', () => () => null);
jest.mock('../Header', () => () => null);
jest.mock('../AppBar', () => () => null);
jest.mock('../AddToCartBar', () => () => null);
jest.mock('./connector', () => Component => Component);

describe('Product / Content', () => {
  const expectedContext = {
    productId: 'SG100',
    quantity: 1,
    options: {},
    optionsPrices: {},
  };

  const getContextValue = () => ProductContext.Provider.mock.lastCall[0].value;

  beforeEach(() => {
    ProductContext.Provider.mockClear();
  });

  it('should provide correct context value', () => {
    render(<Content productId="SG100" />);

    expect(getContextValue()).toEqual(expect.objectContaining(expectedContext));
  });

  it('should show the recently viewed products without the base product', () => {
    render(<Content productId="SG100-1" baseProductId="SG100" variantId="SG100-1" />);

    expect(screen.getByText('product without SG100')).toBeInTheDocument();
  });

  it('should reset options on product update', () => {
    const { rerender } = render(<Content productId="SG100" />);

    act(() => {
      getContextValue().setOption('op1', 'OP_V', 0);
    });

    expect(getContextValue()).toEqual(expect.objectContaining({
      ...expectedContext,
      options: { op1: 'OP_V' },
      optionsPrices: { op1: 0 },
    }));

    rerender(<Content productId="SG200" />);

    expect(getContextValue()).toEqual(expect.objectContaining({
      ...expectedContext,
      productId: 'SG200',
    }));
  });
});
