import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { Store } from 'redux';
import type { LayoutProps } from './components/Layout';
import CouponField from './index';

interface MockState {
  isSupported: boolean;
  isInputHidden: boolean;
  value: string;
}

jest.mock('@shopgate/engage/cart', () => ({
  hasCouponSupport: (state: MockState) => state.isSupported,
  getCouponFieldValue: (state: MockState) => state.value,
  getCouponFieldError: () => '',
  addCouponsToCart: (coupons: string[]) => ({ type: 'ADD_COUPONS', coupons }),
  setCouponFieldValue: (value: string) => ({ type: 'SET_VALUE', value }),
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getHideCartCouponInput: (state: MockState) => state.isInputHidden,
}));
jest.mock('./components/Layout', () => ({
  value, isInputHidden, isButtonDisabled, handleAddCoupon, handleValueChange,
}: LayoutProps) => (isInputHidden ? <p>note</p> : (
  <>
    <input value={value} onChange={event => handleValueChange?.(event.target.value)} />
    <button type="button" aria-disabled={isButtonDisabled} onClick={handleAddCoupon}>add</button>
  </>
)));

const dispatch = jest.fn();

/**
 * Renders the component with a mocked state.
 * @param state State values that differ from the default.
 * @returns The render result.
 */
const renderComponent = (state: Partial<MockState> = {}) => {
  const store = {
    getState: () => ({
      isSupported: true, isInputHidden: false, value: '', ...state,
    }),
    subscribe: () => jest.fn(),
    dispatch,
  } as unknown as Store;

  return render(<Provider store={store}><CouponField /></Provider>);
};

describe('<CouponField />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render an empty field with a disabled button', () => {
    renderComponent();

    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
  });

  it('should not render when the cart does not support coupons', () => {
    const { container } = renderComponent({ isSupported: false });

    expect(container).toBeEmptyDOMElement();
  });

  it('should hide the input when the theme config says so', () => {
    renderComponent({ isInputHidden: true });

    expect(screen.getByText('note')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('should store the typed value', () => {
    renderComponent();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'SAVE' } });

    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_VALUE', value: 'SAVE' });
  });

  it('should add the entered coupon to the cart', () => {
    renderComponent({ value: 'SAVE10' });
    fireEvent.click(screen.getByRole('button'));

    expect(dispatch).toHaveBeenCalledWith({ type: 'ADD_COUPONS', coupons: ['SAVE10'] });
  });
});
