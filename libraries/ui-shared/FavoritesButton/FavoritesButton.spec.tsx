import { Provider } from 'react-redux';
import { createStore } from 'redux';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import FavoritesButton from './index';

jest.mock('@shopgate/pwa-common/helpers/config');
jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites', () => ({
  toggleFavoriteWithListChooser: () => ({ type: 'TOGGLE' }),
}));

interface FavoriteItem {
  productId: string;
  quantity: number;
}

const createState = (items: FavoriteItem[]) => ({
  favorites: { products: { byList: { DEFAULT: { items } } } },
});

type State = ReturnType<typeof createState>;

const setup = (initialState: State, active: boolean) => {
  const store = createStore((
    state: State | undefined,
    action: { type: string; state?: State }
  ) => action.state ?? state ?? initialState);

  const renderButton = (productId: string, isActive = active) => (
    <Provider store={store}>
      <FavoritesButton productId={productId} active={isActive} />
    </Provider>
  );
  const { rerender } = render(renderButton('boots'));

  return {
    update: (state: State) => act(() => {
      store.dispatch({
        type: 'UPDATE',
        state,
      });
    }),
    switchProduct: (productId: string) => rerender(renderButton(productId)),
    setActive: (isActive: boolean) => rerender(renderButton('boots', isActive)),
  };
};

const animate = jest.fn();

describe('<FavoritesButton /> pulse', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
  });

  it('pulses once when the tapped product is saved', () => {
    const { update } = setup(createState([]), false);

    fireEvent.click(screen.getByRole('button'));
    expect(animate).not.toHaveBeenCalled();

    update(createState([{
      productId: 'boots',
      quantity: 1,
    }]));
    update(createState([{
      productId: 'boots',
      quantity: 2,
    }]));

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not pulse when the favorites are loaded', () => {
    const { update } = setup(createState([]), false);

    update(createState([{
      productId: 'boots',
      quantity: 1,
    }]));

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not pulse when another product is saved', () => {
    const { update } = setup(createState([]), false);

    fireEvent.click(screen.getByRole('button'));
    update(createState([{
      productId: 'socks',
      quantity: 1,
    }]));

    expect(animate).not.toHaveBeenCalled();
  });

  it('pulses when a saved product is saved to another list', () => {
    const { update } = setup(createState([{
      productId: 'boots',
      quantity: 1,
    }]), true);

    fireEvent.click(screen.getByRole('button'));
    update(createState([{
      productId: 'boots',
      quantity: 2,
    }]));

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not pulse when the product is removed, or comes back because that failed', () => {
    const saved = createState([{
      productId: 'boots',
      quantity: 1,
    }]);
    const { update } = setup(saved, true);

    fireEvent.click(screen.getByRole('button'));
    update(createState([]));
    update(saved);

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not pulse when the button switches to a saved product', () => {
    const { switchProduct } = setup(createState([{
      productId: 'socks',
      quantity: 1,
    }]), false);

    fireEvent.click(screen.getByRole('button'));
    switchProduct('socks');

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not pulse when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    const { update } = setup(createState([]), false);

    fireEvent.click(screen.getByRole('button'));
    update(createState([{
      productId: 'boots',
      quantity: 1,
    }]));

    expect(animate).not.toHaveBeenCalled();
  });
});

describe('<FavoritesButton /> falling heart', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate.mockReturnValue({});
  });

  it('lets the filled heart fall off when the tapped product is removed', () => {
    const { setActive } = setup(createState([]), true);

    fireEvent.click(screen.getByRole('button'));
    setActive(false);

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not let a heart fall when the product is removed elsewhere', () => {
    const { setActive } = setup(createState([]), true);

    setActive(false);

    expect(animate).not.toHaveBeenCalled();
  });
});
