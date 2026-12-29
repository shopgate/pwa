import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import type { SyntheticEvent } from 'react';
import { useSelector } from 'react-redux';
import {
  hasCouponSupport,
  getCartCoupons,
  getCouponFieldValue,
  getCouponFieldError,
  getIsFetching,
  addCouponsToCart,
  messagesHaveErrors,
  setCouponFieldError,
  setCouponFieldValue,
} from '@shopgate/engage/cart';
import { useAppDispatch, usePulse } from '@shopgate/engage/core/hooks';
import { getHideCartCouponInput } from '@shopgate/engage/settings/selectors/appSettings';
import Layout from './components/Layout';
import { useKeepInPlace } from './useKeepInPlace';

const ON_FOCUS_BLUR_DELAY_MS = 150;
const SUCCESS_DURATION_MS = 2800;
const SHAKE = [0, -6, 5, -3, 0].map(offset => ({ transform: `translateX(${offset}px)` }));
const SHAKE_TIMING = { duration: 320 };

export interface CouponFieldProps {
  /** Called when the input gains or loses focus. */
  onFocus?: (isFocused: boolean) => void;
}

/**
 * The coupon field of the cart, or a note when the theme config hides the input.
 * @returns The coupon field, or null when the cart does not support coupons.
 */
const CouponField = ({ onFocus }: CouponFieldProps) => {
  const dispatch = useAppDispatch();
  const isSupported = useSelector(hasCouponSupport);
  const isInputHidden = useSelector(getHideCartCouponInput);
  const error = useSelector(getCouponFieldError);
  const value = useSelector(getCouponFieldValue);
  const couponCount = useSelector(getCartCoupons).length;
  const isFetchingCart = useSelector(getIsFetching);
  const shake = usePulse(SHAKE, SHAKE_TIMING);
  const [isFocused, setIsFocused] = useState(false);
  const [status, setStatus] = useState<'idle' | 'pending' | 'accepted' | 'done'>('idle');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const isMounted = useRef(true);

  const isLoading = status === 'pending' || status === 'accepted';
  const isButtonVisible = isFocused || !!value;
  const isButtonDisabled = isLoading || !value;

  useKeepInPlace(formRef, couponCount, status === 'accepted' || status === 'done');

  useEffect(() => {
    if (error) {
      shake(formRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (status === 'accepted' && !isFetchingCart) {
      setStatus('done');
    }
  }, [isFetchingCart, status]);

  useEffect(() => {
    if (status !== 'done') {
      return undefined;
    }

    const timer = setTimeout(() => setStatus('idle'), SUCCESS_DURATION_MS);

    return () => clearTimeout(timer);
  }, [status]);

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

    if (isButtonDisabled) {
      return;
    }

    if (isFocused) {
      handleFocusChange(false);
    }

    /**
     * Shows the result of the request.
     * @param isAccepted Whether the coupon was accepted.
     */
    const showResult = (isAccepted: boolean) => {
      if (isMounted.current) {
        setStatus(isAccepted ? 'accepted' : 'idle');
      }
    };

    dispatch(setCouponFieldError());
    setStatus('pending');
    dispatch(addCouponsToCart([value], true, true))
      .then(result => showResult(!messagesHaveErrors(result?.messages)))
      .catch(() => showResult(false));
  }, [dispatch, handleFocusChange, isButtonDisabled, isFocused, value]);

  const handleValueChange = useCallback((next: string) => {
    dispatch(setCouponFieldValue(next));

    if (!next) {
      dispatch(setCouponFieldError());
    }
  }, [dispatch]);

  if (!isSupported) {
    return null;
  }

  return (
    <Layout
      formRef={formRef}
      isInputHidden={isInputHidden}
      handleAddCoupon={handleAddCoupon}
      isLoading={isLoading}
      isSuccessful={status === 'done'}
      isButtonDisabled={isButtonDisabled}
      handleFocusChange={handleFocusChange}
      handleValueChange={handleValueChange}
      iconStyle={{ opacity: isButtonVisible ? 1 : 0 }}
      value={value}
      setInputRef={setInputRef}
      error={error}
    />
  );
};

export default CouponField;
