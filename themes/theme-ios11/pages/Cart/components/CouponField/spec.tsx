import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import type { Store } from 'redux';
import type { LayoutProps } from './components/Layout';
import CouponField from './index';

interface MockState {
  isFetchingCart: boolean;
  isSupported: boolean;
  isInputHidden: boolean;
  value: string;
}

const dispatch = jest.fn();
const mockCoupons: unknown[] = [];

jest.mock('@shopgate/engage/cart', () => ({
  hasCouponSupport: (state: MockState) => state.isSupported,
  getCartCoupons: () => mockCoupons,
  getCouponFieldValue: (state: MockState) => state.value,
  getCouponFieldError: () => '',
  getIsFetching: (state: MockState) => state.isFetchingCart,
  messagesHaveErrors: (messages: { type: string }[] = []) => messages.length > 0,
  addCouponsToCart: (coupons: string[]) => ({
    type: 'ADD_COUPONS',
    coupons,
  }),
  setCouponFieldError: () => ({ type: 'SET_ERROR' }),
  setCouponFieldValue: (value: string) => ({
    type: 'SET_VALUE',
    value,
  }),
}));
jest.mock('@shopgate/engage/components', () => ({
  ViewContext: jest.requireActual('react').createContext({}),
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppDispatch: () => jest.requireActual('react-redux').useDispatch(),
  usePulse: () => jest.fn(),
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getHideCartCouponInput: (state: MockState) => state.isInputHidden,
}));
jest.mock('./components/Layout', () => ({
  value, isInputHidden, isLoading, isSuccessful, isButtonDisabled, handleAddCoupon,
  handleValueChange,
}: LayoutProps) => (isInputHidden ? <p>note</p> : (
  <>
    <input value={value} onChange={event => handleValueChange?.(event.target.value)} />
    <button type="button" aria-disabled={isButtonDisabled} onClick={handleAddCoupon}>add</button>
    {isLoading && <p>loading</p>}
    {isSuccessful && <p>success</p>}
  </>
)));

/**
 * Creates a store with a mocked state.
 * @param state State values that differ from the default.
 * @returns The store.
 */
const createStore = (state: Partial<MockState>) => {
  const mockState = {
    isFetchingCart: false,
    isSupported: true,
    isInputHidden: false,
    value: '',
    ...state,
  };

  return {
    getState: () => mockState,
    subscribe: () => jest.fn(),
    dispatch,
  } as unknown as Store;
};

/**
 * Renders the component with a mocked state.
 * @param state State values that differ from the default.
 * @returns The render result.
 */
const renderComponent = (state: Partial<MockState> = {}) => (
  render(<Provider store={createStore(state)}><CouponField /></Provider>)
);

describe('<CouponField />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    dispatch.mockResolvedValue({});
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

    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_VALUE',
      value: 'SAVE',
    });
  });

  it('should clear the error when the input is cleared', () => {
    renderComponent({ value: 'WRONG' });
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'WRON' } });
    expect(dispatch).not.toHaveBeenCalledWith({ type: 'SET_ERROR' });

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '' } });
    expect(dispatch).toHaveBeenCalledWith({ type: 'SET_ERROR' });
  });

  it('should add the entered coupon and confirm it for a moment', async () => {
    jest.useFakeTimers();
    renderComponent({ value: 'SAVE10' });
    fireEvent.click(screen.getByRole('button'));

    expect(dispatch).toHaveBeenCalledWith({
      type: 'ADD_COUPONS',
      coupons: ['SAVE10'],
    });
    expect(screen.getByText('loading')).toBeInTheDocument();

    await act(async () => { await Promise.resolve(); });
    expect(screen.getByText('success')).toBeInTheDocument();
    expect(screen.queryByText('loading')).not.toBeInTheDocument();

    act(() => { jest.advanceTimersByTime(2700); });
    expect(screen.getByText('success')).toBeInTheDocument();

    act(() => { jest.advanceTimersByTime(100); });
    expect(screen.queryByText('success')).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('should confirm the coupon only after the cart was updated', async () => {
    const { rerender } = renderComponent({
      value: 'SAVE10',
      isFetchingCart: true,
    });
    fireEvent.click(screen.getByRole('button'));
    await act(async () => { await Promise.resolve(); });

    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(screen.queryByText('success')).not.toBeInTheDocument();

    rerender(<Provider store={createStore({ value: '' })}><CouponField /></Provider>);
    expect(screen.getByText('success')).toBeInTheDocument();
    expect(screen.queryByText('loading')).not.toBeInTheDocument();
  });

  it('should not confirm a coupon that was rejected', async () => {
    dispatch.mockResolvedValue({ messages: [{ type: 'error' }] });
    renderComponent({ value: 'WRONG' });
    fireEvent.click(screen.getByRole('button'));
    await act(async () => { await Promise.resolve(); });

    expect(screen.queryByText('loading')).not.toBeInTheDocument();
    expect(screen.queryByText('success')).not.toBeInTheDocument();
  });
});
