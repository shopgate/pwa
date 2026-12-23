import { fireEvent, render, screen } from '@testing-library/react';
import CartItemProductProvider from '../CartItemProductProvider';
import { useCartItemProduct } from '../CartItem.hooks';

const mockDeleteProduct = jest.fn();
const mockUpdateProduct = jest.fn();
const mockRemoveCard = jest.fn();

jest.mock('@shopgate/engage/cart', () => ({
  CART_ITEM_TYPE_PRODUCT: 'product',
}));
jest.mock('../CartItemProductProvider.connector', () => Component => props => (
  <Component {...props} deleteProduct={mockDeleteProduct} updateProduct={mockUpdateProduct} />
));

const cartItem = {
  id: 'item-1',
  product: { id: 'product-1' },
  quantity: 1,
  messages: [],
};

/**
 * @returns {JSX.Element}
 */
const Row = () => {
  const { handleRemove, handleUpdate } = useCartItemProduct();

  return (
    <>
      <button type="button" onClick={handleRemove}>Remove</button>
      <button type="button" onClick={() => handleUpdate(0)}>Set to 0</button>
      <button type="button" onClick={() => handleUpdate(2)}>Set to 2</button>
    </>
  );
};

/**
 * @returns {JSX.Element}
 */
const CardRow = () => {
  const { cardRef } = useCartItemProduct();
  cardRef.current = { remove: mockRemoveCard };

  return <Row />;
};

describe('<CartItemProductProvider />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('removes the product right away outside of a card', () => {
    render(<CartItemProductProvider cartItem={cartItem}><Row /></CartItemProductProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockDeleteProduct).toHaveBeenCalledWith('item-1');
  });

  it('lets the card move out before the product is removed', () => {
    render(<CartItemProductProvider cartItem={cartItem}><CardRow /></CartItemProductProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockRemoveCard).toHaveBeenCalledTimes(1);
    expect(mockDeleteProduct).not.toHaveBeenCalled();
  });

  it('removes the product when the quantity is set to 0', () => {
    render(<CartItemProductProvider cartItem={cartItem}><Row /></CartItemProductProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Set to 0' }));

    expect(mockDeleteProduct).toHaveBeenCalledWith('item-1');
    expect(mockUpdateProduct).not.toHaveBeenCalled();
  });

  it('updates the product when the quantity changes', () => {
    render(<CartItemProductProvider cartItem={cartItem}><Row /></CartItemProductProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Set to 2' }));

    expect(mockUpdateProduct).toHaveBeenCalledWith('item-1', 2);
  });
});
