import { fireEvent, render, screen } from '@testing-library/react';
import CartItemProductProvider from '../CartItemProductProvider';
import { useCartItemProduct } from '../CartItem.hooks';

const mockDeleteProduct = jest.fn();
const mockUpdateProduct = jest.fn();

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
  const { cartItemRef, handleRemove, handleUpdate } = useCartItemProduct();

  return (
    <li data-testid="row">
      <div ref={cartItemRef}>
        <button type="button" onClick={handleRemove}>Remove</button>
        <button type="button" onClick={() => handleUpdate(0)}>Set to 0</button>
        <button type="button" onClick={() => handleUpdate(2)}>Set to 2</button>
      </div>
    </li>
  );
};

const row = (
  <CartItemProductProvider cartItem={cartItem}>
    <Row />
  </CartItemProductProvider>
);

const animate = jest.fn();

describe('<CartItemProductProvider />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Element.prototype.animate = animate;
  });

  it('removes the product right away while its row slides out', () => {
    render(<ul>{row}</ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockDeleteProduct).toHaveBeenCalledWith('item-1');
    expect(animate.mock.instances).toEqual([screen.getByTestId('row')]);
  });

  it('slides out the whole card when the row is inside of one', () => {
    render(<ul><li data-testid="card"><ul>{row}</ul></li></ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(animate.mock.instances).toEqual([screen.getByTestId('card')]);
  });

  it('slides out when the quantity is set to 0', () => {
    render(<ul>{row}</ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Set to 0' }));

    expect(mockUpdateProduct).toHaveBeenCalledWith('item-1', 0);
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('stays in place when the quantity changes', () => {
    render(<ul>{row}</ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Set to 2' }));

    expect(mockUpdateProduct).toHaveBeenCalledWith('item-1', 2);
    expect(animate).not.toHaveBeenCalled();
  });
});
