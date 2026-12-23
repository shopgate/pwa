import type {
  ComponentType, CSSProperties, Ref, SyntheticEvent,
} from 'react';
import { TextField as UntypedTextField, Typography } from '@shopgate/engage/components';
import { ButtonBase, CircularProgress } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { makeStyles } from '@shopgate/engage/styles';
import CouponFieldIcon from './components/CouponFieldIcon';
import CouponSuccess from './components/CouponSuccess';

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
  error?: string;
  formRef?: Ref<HTMLFormElement>;
  handleAddCoupon?: (event: SyntheticEvent) => void;
  handleFocusChange?: (isFocused: boolean) => void;
  handleValueChange?: (value: string) => void;
  iconStyle?: CSSProperties;
  isButtonDisabled?: boolean;
  /** Shows a note that coupons can be redeemed at checkout instead of the input. */
  isInputHidden?: boolean;
  isLoading?: boolean;
  /** Covers the input with the confirmation that the coupon was added. */
  isSuccessful?: boolean;
  setInputRef?: (input: HTMLInputElement | null) => void;
  value?: string;
}

const easing = '450ms cubic-bezier(0.23, 1, 0.32, 1)';

const useStyles = makeStyles()(theme => ({
  container: {
    position: 'relative',
    width: '100%',
    fontSize: theme.typography.body2.fontSize,
  },
  input: {
    '&[data-hidden]': {
      visibility: 'hidden',
      '& .underline': {
        visibility: 'visible',
      },
    },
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
    top: 14,
    right: 0,
  },
}));

/**
 * The Coupon Field Layout component.
 * @returns The form with the coupon input, or the note.
 */
const Layout = ({
  error,
  formRef,
  handleAddCoupon,
  handleFocusChange,
  handleValueChange,
  iconStyle,
  isButtonDisabled = false,
  isInputHidden = false,
  isLoading = false,
  isSuccessful = false,
  setInputRef,
  value = '',
}: LayoutProps) => {
  const { classes, cx } = useStyles();

  if (isInputHidden) {
    return (
      <Typography variant="caption" display="block" className="theme__cart__coupon-hint">
        {i18n.text('cart.coupons_redeemable_at_checkout')}
      </Typography>
    );
  }

  return (
    <form
      ref={formRef}
      className={cx(classes.container, 'theme__cart__coupon')}
      onSubmit={handleAddCoupon}
      aria-busy={isLoading || undefined}
      data-test-id="couponField"
    >
      <div className={classes.input} data-hidden={isSuccessful || undefined}>
        <TextField
          disabled={isLoading || isSuccessful}
          name="coupon-code-field"
          onFocusChange={handleFocusChange}
          onChange={handleValueChange}
          setRef={setInputRef}
          value={value}
          label="cart.redeem_coupon"
          errorText={error}
        />
        {isLoading ? (
          <div className={classes.icon}>
            <CircularProgress size={24} />
          </div>
        ) : (
          <ButtonBase
            type="submit"
            testId="CouponSubmitButton"
            style={iconStyle}
            className={classes.icon}
            disabled={isButtonDisabled}
            disableRipple
            aria-label={i18n.text('cart.submit_coupon')}
          >
            <CouponFieldIcon disabled={isButtonDisabled} />
          </ButtonBase>
        )}
      </div>
      {isSuccessful && <CouponSuccess />}
    </form>
  );
};

export default Layout;
