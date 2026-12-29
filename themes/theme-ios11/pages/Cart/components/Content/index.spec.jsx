/* eslint-disable react/prop-types */
import { act, render, screen } from '@testing-library/react';
import { useSideBar } from '../../../../components/TabBar/hooks';
import CartContent from './index';

let mockOnFocus;
let mockWidth = 400;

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
  PaymentBar: ({ visible, minBottomSpace }) => (
    <div data-testid="payment-bar" data-space={minBottomSpace}>{visible ? 'visible' : 'hidden'}</div>
  ),
  // eslint-disable-next-line global-require
  CartContext: require('react').createContext(),
}));
jest.mock('@shopgate/engage/cart/components/CartCard', () => ({
  CartCard: ({ item, onFocus }) => {
    mockOnFocus = onFocus;
    return <li>{item.id}</li>;
  },
}));
jest.mock('@shopgate/engage/cart/components/FreeShippingBar', () => ({
  FreeShippingBar: () => null,
}));
jest.mock('@shopgate/engage/components', () => ({
  EntryList: ({ children }) => <ul>{children}</ul>,
  MessageBar: () => null,
  SurroundPortals: ({ children }) => children,
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useElementSize: () => ({ width: mockWidth }),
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
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getCartPaymentBarSettings: jest.fn(),
}));
jest.mock('Components/AppBar/presets', () => ({ BackBar: () => null }));
jest.mock('../../../../components/TabBar/hooks', () => ({
  useFooterBarLayout: () => ({}),
  useSideBar: jest.fn(() => null),
}));
jest.mock('../Empty', () => () => <p>empty</p>);
jest.mock('../Footer', () => () => null);
jest.mock('../Summary', () => ({ sidebar }) => <aside>{sidebar ? 'next to' : 'below'}</aside>);
jest.mock('./connector', () => Component => Component);
jest.mock('./useSummaryButton', () => ({ useSummaryButton: () => null }));

describe('<CartContent />', () => {
  const cartItems = [{ id: 'item-1' }, { id: 'item-2' }];

  beforeEach(() => {
    mockWidth = 400;
  });

  it('should show the products, the summary below them and the payment bar', () => {
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('complementary')).toHaveTextContent('below');
    expect(screen.getByTestId('payment-bar')).toBeInTheDocument();
  });

  it('should show the summary next to the products instead of the payment bar on wide screens', () => {
    mockWidth = 1180;
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);

    expect(screen.getByRole('complementary')).toHaveTextContent('next to');
    expect(screen.queryByTestId('payment-bar')).not.toBeInTheDocument();
  });

  it('should hide the payment bar while a field is focused', () => {
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('visible');

    act(() => mockOnFocus(true));
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('hidden');

    act(() => mockOnFocus(false));
    expect(screen.getByTestId('payment-bar')).toHaveTextContent('visible');
  });

  it('should keep space below the payment bar when the tab bar is at the side', () => {
    useSideBar.mockReturnValueOnce('left');
    render(<CartContent cartItems={cartItems} isUserLoggedIn={false} />);

    expect(screen.getByTestId('payment-bar')).toHaveAttribute('data-space', '24');
  });

  it('should show the empty state without products', () => {
    render(<CartContent cartItems={[]} isUserLoggedIn={false} />);

    expect(screen.getByText('empty')).toBeInTheDocument();
    expect(screen.queryByTestId('payment-bar')).not.toBeInTheDocument();
  });
});

/* eslint-enable react/prop-types */
