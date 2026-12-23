/* eslint-disable react/prop-types */
import React from 'react';
import { render } from '@testing-library/react';
import { getDiscounts } from '@shopgate/pwa-common-commerce/cart/selectors';
import PaymentBarDiscounts from '../PaymentBarDiscounts';
import { CartContext } from '../../../cart.context';

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: selector => selector(),
}));
jest.mock('@shopgate/pwa-common-commerce/cart/selectors', () => ({ getDiscounts: jest.fn() }));
jest.mock('@shopgate/engage/core/hooks', () => ({ useIsShown: () => ({ current: false }) }));
jest.mock('@shopgate/engage/components', () => ({
  get CartTotalLine() {
    return jest.requireActual('@shopgate/pwa-ui-shared/CartTotalLine').default;
  },
  SurroundPortals: ({ children }) => children,
  I18n: {
    Text: ({ string, params }) => <span>{params?.label ? `${string} ${params.label}` : string}</span>,
    Price: ({ price, currency }) => <span>{`${price} ${currency}`}</span>,
  },
}));

jest.mock('@shopgate/pwa-common-commerce/cart', () => ({
  CART_PAYMENT_BAR_TOTALS_DISCOUNTS: 'CART_PAYMENT_BAR_TOTALS_DISCOUNTS',
}));

describe('<PaymentBarDiscounts />', () => {
  const renderWithCartContext = ui => render(
    <CartContext.Provider
      value={{
        currency: 'EUR',
        isLoading: false,
        hasPromotionCoupons: false,
      }}
    >
      {ui}
    </CartContext.Provider>
  );

  it('should keep the line of a discount when another one is removed', () => {
    const summer = {
      label: 'Summer',
      amount: 10,
    };
    const winter = {
      label: 'Winter',
      amount: 5,
    };
    getDiscounts.mockReturnValue([summer, winter]);
    const { container, rerender } = render(<PaymentBarDiscounts />);
    const line = container.querySelectorAll('[data-test-id="discountCartTotal"]')[1];

    getDiscounts.mockReturnValue([winter]);
    rerender(<PaymentBarDiscounts className="updated" />);

    expect(container.querySelector('[data-test-id="discountCartTotal"]')).toBe(line);
  });

  it('should render discount labels and signed amounts', () => {
    getDiscounts.mockReturnValue([
      {
        label: 'Coupon',
        amount: 10,
      },
      {
        label: '',
        amount: 2,
      },
    ]);
    const { container } = renderWithCartContext(<PaymentBarDiscounts />);

    expect(container.querySelectorAll('[data-test-id="discountCartTotal"]')).toHaveLength(2);
    expect(container).toHaveTextContent('cart.discount_with_label Coupon:');
    expect(container).toHaveTextContent('cart.discount:');
    expect(container).toHaveTextContent('-10 EUR');
    expect(container).toHaveTextContent('-2 EUR');
  });

  it('should be empty render', () => {
    getDiscounts.mockReturnValue(null);
    const { container } = renderWithCartContext(<PaymentBarDiscounts />);
    expect(container.firstChild).toBeNull();
  });
});
/* eslint-enable react/prop-types */
