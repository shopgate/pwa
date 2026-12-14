import { useCallback, useRef, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  hasCouponSupport,
  getCouponFieldValue,
  getCouponFieldError,
  addCouponsToCart,
  setCouponFieldValue,
} from '@shopgate/engage/cart';
import { getHideCartCouponInput } from '@shopgate/engage/settings/selectors/appSettings';
import Layout from './components/Layout';

const ON_FOCUS_BLUR_DELAY_MS = 150;

export interface CouponFieldProps {
  /** Renders the field without its own spacing and card, for use inside another container. */
  embedded?: boolean;
  isLoading?: boolean;
  /** Called when the input gains or loses focus. */
  onFocus?: (isFocused: boolean) => void;
}

/**
 * The coupon field of the cart, or a note when the theme config hides the input.
 * @returns The coupon field, or null when the cart does not support coupons.
 */
const CouponField = ({ embedded = false, isLoading = false, onFocus }: CouponFieldProps) => {
  const dispatch = useDispatch() as unknown as (action: unknown) => unknown;
  const isSupported = useSelector(hasCouponSupport);
  const isInputHidden = useSelector(getHideCartCouponInput);
  const error = useSelector(getCouponFieldError);
  const value = useSelector(getCouponFieldValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isButtonVisible = isFocused || !!value;
  const isButtonDisabled = isLoading || !value;

  const setInputRef = useCallback((input: HTMLInputElement | null) => {
    inputRef.current = input;
  }, []);

  const handleFocusChange = useCallback((nextFocused: boolean) => {
    if (!nextFocused && inputRef.current) {
      inputRef.current.blur();
    }

    setIsFocused(nextFocused);

    setTimeout(() => {
      onFocus?.(nextFocused);
    }, nextFocused ? 0 : ON_FOCUS_BLUR_DELAY_MS);
  }, [onFocus]);

  const handleAddCoupon = useCallback((event: SyntheticEvent) => {
    event.preventDefault();

    if (!isButtonVisible) {
      return;
    }

    if (isFocused) {
      handleFocusChange(false);
    }

    dispatch(addCouponsToCart([value]));
  }, [dispatch, handleFocusChange, isButtonVisible, isFocused, value]);

  const handleValueChange = useCallback((next: string) => {
    dispatch(setCouponFieldValue(next));
  }, [dispatch]);

  if (!isSupported) {
    return null;
  }

  return (
    <div>
      <Layout
        embedded={embedded}
        isInputHidden={isInputHidden}
        handleAddCoupon={handleAddCoupon}
        isLoading={isLoading}
        isButtonDisabled={isButtonDisabled}
        handleFocusChange={handleFocusChange}
        handleValueChange={handleValueChange}
        iconStyle={{ opacity: isButtonVisible ? 1 : 0 }}
        value={value}
        setInputRef={setInputRef}
        error={error}
      />
    </div>
  );
};

export default CouponField;
