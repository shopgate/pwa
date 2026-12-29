import { act, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { combineReducers, createStore } from 'redux';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { DEFAULT_APP_SETTINGS } from '@shopgate/engage/settings/reducers/appSettings';
import freeShippingBar from '../../freeShippingBar/reducer';
import FreeShippingBar from './FreeShippingBar';

jest.mock('@shopgate/engage/a11y/hooks', () => ({ useReduceMotion: jest.fn(() => false) }));
jest.mock('@shopgate/engage/components', () => ({
  Card: ({ children, ...props }: { children: React.ReactNode }) => (
    <div data-testid="bar" {...props}>{children}</div>
  ),
  I18n: {
    Text: ({ string, children }: { string: string; children?: React.ReactNode }) => (
      <span>
        {string}
        {children}
      </span>
    ),
    Price: ({ price }: { price: number }) => <b>{price}</b>,
  },
  SurroundPortals: ({ children }: { children: React.ReactNode }) => children,
  TickIcon: () => null,
}));

const createCart = (amount: number) => ({
  currency: 'EUR',
  items: [{ type: 'product' }],
  totals: [{
    type: 'grandTotal',
    amount,
  }],
});

const renderBar = (amount: number, shownProgress = 0, show = true) => {
  const settings = {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      cart: {
        ...DEFAULT_APP_SETTINGS.cart,
        freeShippingBar: {
          show,
          threshold: 50,
        },
      },
    },
  };
  const store = createStore(combineReducers({
    cart: (state = { data: createCart(amount) }, action: { type: string; amount?: number }) => (
      action.type === 'CART' ? { data: createCart(action.amount ?? 0) } : state
    ),
    settings: () => settings,
    freeShippingBar,
  }), { freeShippingBar: { shownProgress } } as never);

  render(<Provider store={store}><FreeShippingBar /></Provider>);

  return store;
};

describe('<FreeShippingBar />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders nothing while the bar is off', () => {
    renderBar(40, 0, false);
    expect(screen.queryByTestId('bar')).not.toBeInTheDocument();
  });

  it('shows the missing amount and stores the shown progress', () => {
    const store = renderBar(40);

    expect(screen.getByText('cart.free_shipping_missing')).toHaveTextContent('10');
    expect(screen.getByTestId('bar')).not.toHaveAttribute('data-celebration');
    expect(store.getState().freeShippingBar).toEqual({ shownProgress: 80 });
  });

  it('fills up and bursts when the amount is reached in the cart', () => {
    const store = renderBar(40);

    act(() => {
      store.dispatch({
        type: 'CART',
        amount: 60,
      });
    });
    expect(screen.getByTestId('bar')).toHaveAttribute('data-celebration', 'filling');
    expect(screen.getByText('cart.free_shipping_reached')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(700);
    });
    expect(screen.getByTestId('bar')).toHaveAttribute('data-celebration', 'burst');
  });

  it('celebrates on opening the cart when the amount was reached outside', () => {
    renderBar(60, 80);
    expect(screen.getByTestId('bar')).toHaveAttribute('data-celebration', 'filling');
  });

  it('does not celebrate again when the cart is opened again', () => {
    renderBar(60, 100);

    expect(screen.getByTestId('bar')).not.toHaveAttribute('data-celebration');
    expect(screen.getByText('cart.free_shipping_reached')).toBeInTheDocument();
  });

  it('shows the new state right away with reduced motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    renderBar(60, 80);

    expect(screen.getByTestId('bar')).not.toHaveAttribute('data-celebration');
    expect(screen.getByText('cart.free_shipping_reached')).toBeInTheDocument();
  });
});
