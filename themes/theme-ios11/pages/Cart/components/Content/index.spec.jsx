/* eslint-disable react/prop-types */
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useMediaQuery } from '@shopgate/engage/styles';
import { useFooterBarLayout } from '../../../../components/TabBar/hooks';
import CartContent from './index';

let mockOnFocus;

jest.mock('react-redux', () => ({
  useSelector: jest.fn(() => ({})),
}));
jest.mock('@shopgate/pwa-common/providers/', () => ({
  // eslint-disable-next-line global-require
  LoadingContext: require('react').createContext({ isLoading: () => false }),
}));
jest.mock('@shopgate/engage/cart', () => ({
  getCartConfig: () => ({}),
  sortCartItems: items => items,
  CART_PATH: '/cart',
  PaymentBar: ({ visible }) => <div data-testid="payment-bar">{visible ? 'visible' : 'hidden'}</div>,
  PaymentBarTotals: () => null,
  // eslint-disable-next-line global-require
  CartContext: require('react').createContext(),
  CartItemGroup: ({ children }) => children,
  CartItem: ({ onFocus }) => {
    mockOnFocus = onFocus;
    return null;
  },
}));
jest.mock('@shopgate/engage/components', () => ({
  MessageBar: () => null,
  CardList: ({ children }) => children,
  SurroundPortals: ({ children }) => children,
}));
jest.mock('@shopgate/engage/locations', () => ({ FulfillmentSheet: () => null }));
jest.mock('@shopgate/engage/core/config', () => ({ getPageSettings: () => ({}) }));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useLeavingItems: items => items,
  useEmptyStateFadeIn: () => undefined,
}));
jest.mock('@shopgate/engage/product', () => ({
  ProductListTypeProvider: ({ children }) => children,
}));
jest.mock('@shopgate/engage/styles', () => ({
  makeStyles: () => () => () => ({
    classes: {},
    cx: () => '',
  }),
  useMediaQuery: jest.fn(),
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getCartPaymentBarSettings: jest.fn(),
}));
jest.mock('Components/AppBar/presets', () => ({ BackBar: () => null }));
jest.mock('../../../../components/TabBar/hooks', () => ({ useFooterBarLayout: jest.fn(() => ({})) }));
jest.mock('../CouponField', () => () => null);
jest.mock('../Empty', () => () => null);
jest.mock('../Footer', () => () => null);
jest.mock('../Summary', () => () => null);
jest.mock('./connector', () => Component => Component);

/**
 * Makes the media query of the wide layout match or not.
 * @param {boolean} isWide Whether the wide layout is active.
 */
const setWide = (isWide) => {
  useMediaQuery.mockImplementation(
    query => query({ breakpoints: { up: key => key } }) === 'md' && isWide
  );
};

describe('<CartContent />', () => {
  const cartItems = [{ id: 'item-1' }];

  it('should hide the payment bar while a field is focused', () => {
    setWide(false);
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('visible');

    act(() => mockOnFocus(true));
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('hidden');

    act(() => mockOnFocus(false));
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('visible');
  });

  it('should show the payment bar again when the layout changes while a field is focused', () => {
    setWide(false);
    const { rerender } = render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);
    act(() => mockOnFocus(true));

    setWide(true);
    rerender(<CartContent cartItems={[...cartItems]} isUserLoggedIn={false} />);
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('visible');
  });

  it.each([true, false])('should lay out the payment bar for the wide layout: %s', (isWide) => {
    setWide(isWide);
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);

    expect(useFooterBarLayout.mock.calls.pop()[1]).toBe(isWide);
  });
});

/* eslint-enable react/prop-types */
