import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import FavoriteItem from './Item';

const mockDispatch = jest.fn();
let mockWishlistMode = 'REMOVE_ON_ADD';
let mockNotesEnabled = true;

jest.mock('react-redux', () => ({ useStore: () => ({ getState: () => ({}) }) }));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useAppSelector: (selector: (state: unknown) => unknown) => selector({}),
}));
jest.mock('@shopgate/engage/settings/selectors/shopSettings', () => ({
  getWishlistMode: () => mockWishlistMode,
  getWishlistItemNotesEnabled: () => mockNotesEnabled,
  getWishlistItemQuantityEnabled: () => true,
}));
jest.mock('@shopgate/engage/core/helpers', () => ({
  bin2hex: (value: string) => value,
  hasNewServices: () => false,
  i18n: { text: (key: string) => key },
}));
jest.mock('@shopgate/engage/core/actions', () => ({
  historyPush: (params: object) => ({
    type: 'PUSH',
    params,
  }),
}));
jest.mock('@shopgate/engage/a11y', () => ({ broadcastLiveMessage: jest.fn() }));
jest.mock('@shopgate/engage/locations', () => ({ makeIsRopeProductOrderable: () => () => null }));
jest.mock('@shopgate/engage/product', () => ({
  ITEM_PATH: '/item',
  PriceInfo: () => null,
  ProductImage: () => null,
  ProductListEntryProvider: ({ children }: { children: unknown }) => children,
}));
jest.mock('@shopgate/pwa-common-commerce/cart/helpers', () => ({
  messagesHaveErrors: (messages: { type: string }[] = []) => messages.some(({ type }) => type === 'error'),
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites', () => ({
  updateFavorite: (...args: unknown[]) => ({
    type: 'UPDATE',
    args,
  }),
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/action-creators', () => ({
  openFavoritesCommentDialog: (...args: unknown[]) => ({
    type: 'OPEN_COMMENT',
    args,
  }),
}));
jest.mock('@shopgate/pwa-ui-shared/Price', () => () => null);
jest.mock('@shopgate/pwa-ui-shared/PriceStriked', () => () => null);
jest.mock('@shopgate/pwa-ui-shared/Availability', () => ({ text }: { text: string }) => text);
jest.mock('@shopgate/engage/components/v2', () => ({
  ButtonBase: 'button',
  IconButton: 'button',
}));
jest.mock('@shopgate/engage/components', () => {
  const { Children, forwardRef, useImperativeHandle } = jest.requireActual('react');

  return {
    ChevronIcon: () => null,
    Ellipsis: ({ children }: { children: unknown }) => children,
    Link: ({ children }: { children: unknown }) => children,
    TextLink: ({ children }: { children: unknown }) => children,
    SafeHtml: ({ html }: { html: string }) => html,
    SurroundPortals: ({ children }: { children: unknown }) => children,
    TrashOutlineIcon: () => null,
    EntryCard: forwardRef((props: Record<string, unknown>, ref: unknown) => {
      useImperativeHandle(ref, () => ({ remove: props.onDelete }));
      return Children.toArray([
        props.children, props.action, props.quantity, props.price, props.button, props.note,
      ]);
    }),
  };
});
jest.mock('../../../product/components/VariantSelectSheet', () => ({}));
jest.mock('../../../product/components/QuantityStepper', () => ({
  QuantityStepper: ({ value, onChange }: { value: number; onChange: (value: number) => void }) => (
    <button type="button" onClick={() => onChange(value + 1)}>{`quantity ${value}`}</button>
  ),
}));
jest.mock('../../../product/components/AddToCartButton', () => ({
  AddToCartButton: ({ state, onClick, className }: {
    state: string; onClick: () => void; className: string;
  }) => (
    <button type="button" onClick={onClick} className={className}>{`add ${state}`}</button>
  ),
}));

const product = {
  id: 'shirt',
  name: 'Shirt',
  availability: {
    text: 'In stock',
    state: 'ok',
  },
  stock: { orderable: true },
};
const addToCart = jest.fn();
const removeItem = jest.fn();

/**
 * Renders the card.
 * @param notes The comment of the item.
 * @param flags The flags of the product.
 * @returns The render result.
 */
const renderItem = (notes = '', flags = {}) => render(
  <FavoriteItem
    listId="list-1"
    product={{
      ...product,
      flags,
    }}
    notes={notes}
    quantity={2}
    addToCart={addToCart}
    removeItem={removeItem}
  />
);

describe('<FavoriteItem />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockWishlistMode = 'REMOVE_ON_ADD';
    mockNotesEnabled = true;
    addToCart.mockResolvedValue({});
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should remove the product from the list with the delete button', () => {
    renderItem();
    fireEvent.click(screen.getByRole('button', { name: 'favorites.remove' }));

    expect(removeItem).toHaveBeenCalledWith('shirt');
  });

  it('should keep the class name that merchant CSS uses for the add to cart button', () => {
    renderItem();

    expect(screen.getByRole('button', { name: 'add idle' })).toHaveClass('ui-shared__add-to-cart-button');
  });

  it('should confirm that the product was added before it leaves the list', async () => {
    renderItem();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'add idle' }));
    });

    expect(addToCart).toHaveBeenCalledWith(expect.objectContaining({ id: 'shirt' }), 2);
    expect(screen.getByRole('button', { name: 'add added' })).toBeInTheDocument();
    expect(removeItem).not.toHaveBeenCalled();

    act(() => { jest.advanceTimersByTime(1500); });
    expect(removeItem).toHaveBeenCalledWith('shirt');
  });

  it('should keep the product when it could not be added', async () => {
    addToCart.mockResolvedValue({ messages: [{ type: 'error' }] });
    renderItem();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'add idle' }));
    });
    act(() => { jest.advanceTimersByTime(1500); });

    expect(removeItem).not.toHaveBeenCalled();
  });

  it('should keep the product when the shop does not remove added products', async () => {
    mockWishlistMode = 'persistOnAdd';
    renderItem();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'add idle' }));
    });
    act(() => { jest.advanceTimersByTime(1500); });

    expect(removeItem).not.toHaveBeenCalled();
  });

  it('should open the product page when options have to be chosen', () => {
    renderItem('', { hasOptions: true });
    fireEvent.click(screen.getByRole('button', { name: 'add idle' }));

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'PUSH',
      params: { pathname: '/item/shirt' },
    });
    expect(addToCart).not.toHaveBeenCalled();
  });

  it('should save a changed quantity', () => {
    renderItem('For Anna');
    fireEvent.click(screen.getByRole('button', { name: 'quantity 2' }));

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'UPDATE',
      args: ['shirt', 'list-1', 3, 'For Anna'],
    });
  });

  it('should open the comment', () => {
    renderItem('For Anna');
    fireEvent.click(screen.getByRole('button', { name: 'favorites.comments.edit: For Anna' }));

    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'OPEN_COMMENT',
      args: ['shirt', 'list-1'],
    });
  });

  it('should offer to add a comment', () => {
    renderItem();

    expect(screen.getByRole('button', { name: 'favorites.comments.add' })).toBeInTheDocument();
  });

  it('should not show the comment row when comments are disabled', () => {
    mockNotesEnabled = false;
    renderItem('For Anna');

    expect(screen.queryByText('For Anna')).not.toBeInTheDocument();
  });
});
