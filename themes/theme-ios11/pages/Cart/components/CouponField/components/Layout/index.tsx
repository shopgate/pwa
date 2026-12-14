import type { ComponentType, CSSProperties, SyntheticEvent } from 'react';
import { TextField as UntypedTextField, Card, Typography } from '@shopgate/engage/components';
import { i18n, usePageSettings } from '@shopgate/engage/core';
import { makeStyles } from '@shopgate/engage/styles';
import CouponFieldIcon from './components/CouponFieldIcon';

const TextField = UntypedTextField as unknown as ComponentType<{
  className?: string;
  disabled?: boolean;
  errorText?: string;
  label?: string;
  name: string;
  onChange?: (value: string) => void;
  onFocusChange?: (isFocused: boolean) => void;
  setRef?: (input: HTMLInputElement | null) => void;
  value?: string;
}>;

export interface LayoutProps {
  /** Renders the field without its own spacing and card, for use inside another container. */
  embedded?: boolean;
  error?: string;
  handleAddCoupon?: (event: SyntheticEvent) => void;
  handleFocusChange?: (isFocused: boolean) => void;
  handleValueChange?: (value: string) => void;
  iconStyle?: CSSProperties;
  isButtonDisabled?: boolean;
  /** Shows a note that coupons can be redeemed at checkout instead of the input. */
  isInputHidden?: boolean;
  isLoading?: boolean;
  setInputRef?: (input: HTMLInputElement | null) => void;
  value?: string;
}

const easing = '450ms cubic-bezier(0.23, 1, 0.32, 1)';

const useStyles = makeStyles()(theme => ({
  wrapper: {
    padding: theme.spacing(1, 2),
  },
  wrapperCard: {
    padding: theme.spacing(1, 2),
    margin: theme.spacing(1.5, 1.5, 2),
    boxSizing: 'border-box',
  },
  container: {
    position: 'relative',
    width: '100%',
    fontSize: theme.typography.body2.fontSize,
  },
  input: {
    '& .errorText': {
      position: 'inherit',
      whiteSpace: 'inherit',
    },
  },
  icon: {
    color: theme.palette.primary.main,
    fontSize: theme.components.icon.large,
    position: 'absolute',
    transition: `opacity ${easing}`,
    cursor: 'pointer',
    top: 14,
    right: 0,
  },
}));

/**
 * The Coupon Field Layout component.
 * @returns The form with the coupon input, or the note.
 */
const Layout = ({
  embedded = false,
  error,
  handleAddCoupon,
  handleFocusChange,
  handleValueChange,
  iconStyle,
  isButtonDisabled = false,
  isInputHidden = false,
  isLoading = false,
  setInputRef,
  value = '',
}: LayoutProps) => {
  const { classes, cx } = useStyles();
  const { cartItemsDisplay = 'line' } = usePageSettings() as { cartItemsDisplay?: string };
  const isCard = !embedded && cartItemsDisplay !== 'line';
  const Wrapper = isCard ? Card : 'div';
  const wrapperClassName = isCard ? classes.wrapperCard : classes.wrapper;

  if (isInputHidden) {
    return (
      <Wrapper className={embedded ? undefined : wrapperClassName}>
        <Typography variant="caption" display="block" className="theme__cart__coupon-hint">
          {i18n.text('cart.coupons_redeemable_at_checkout')}
        </Typography>
      </Wrapper>
    );
  }

  return (
    <Wrapper className={embedded ? undefined : wrapperClassName}>
      <form className={cx(classes.container, 'theme__cart__coupon')} onSubmit={handleAddCoupon} data-test-id="couponField">
        <TextField
          disabled={isLoading}
          name="coupon-code-field"
          onFocusChange={handleFocusChange}
          onChange={handleValueChange}
          setRef={setInputRef}
          value={value}
          label="cart.redeem_coupon"
          errorText={error}
          className={classes.input}
        />
        <div
          data-test-id="CouponSubmitButton"
          style={iconStyle}
          className={classes.icon}
          onKeyDown={handleAddCoupon}
          onClick={handleAddCoupon}
          role="button"
          aria-hidden={isButtonDisabled}
          tabIndex={0}
          aria-label={i18n.text('cart.submit_coupon')}
        >
          <CouponFieldIcon disabled={isButtonDisabled} />
        </div>
      </form>
    </Wrapper>
  );
};

export default Layout;
