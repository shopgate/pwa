import { useContext, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { ChevronIcon, I18n, SurroundPortals } from '@shopgate/engage/components';
import { CART_CHECKOUT_BUTTON, CART_SUMMARY_BUTTON } from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import { Button } from '@shopgate/engage/components/v2';
import { CHECKOUT_PATH } from '@shopgate/engage/checkout/constants';
import { getGrandTotal, getOrderableStatus } from '@shopgate/pwa-common-commerce/cart/selectors';
import { makeStyles } from '@shopgate/engage/styles';
import { CartContext } from '../../cart.context';

export interface PaymentBarCheckoutButtonProps {
  /** Whether the label carries the grand total. */
  showTotal?: boolean;
  /** Scrolls to the summary. While it is set, the button does this instead of the checkout. */
  onShowSummary?: (() => void) | null;
}

/** The part of the cart context the button reads; `hideTotal` is an untyped config property. */
interface CheckoutButtonCartContext {
  isLoading: boolean;
  currency: string;
  config?: { hideTotal?: boolean };
}

const useStyles = makeStyles()({
  arrow: {
    display: 'inline-flex',
    marginLeft: 6,
    fontSize: '1.4em',
    transform: 'rotate(-90deg)',
  },
});

/**
 * Renders the cart payment bar checkout button.
 * @returns The checkout button.
 */
const PaymentBarCheckoutButton = ({
  showTotal = false, onShowSummary = null,
}: PaymentBarCheckoutButtonProps) => {
  const { classes } = useStyles();
  const isOrderable = useSelector(getOrderableStatus);
  const grandTotal = useSelector(getGrandTotal);
  const {
    isLoading, currency, config: { hideTotal } = {},
  } = useContext(CartContext) as CheckoutButtonCartContext;
  const isActive = useMemo(() => (isOrderable && !isLoading), [isLoading, isOrderable]);
  const withTotal = showTotal && !hideTotal && !!currency && typeof grandTotal === 'number';

  const total = withTotal && (
    <>
      <span aria-hidden>{'\u00A0·\u00A0'}</span>
      <I18n.Price price={grandTotal} currency={currency} />
    </>
  );

  if (onShowSummary) {
    return (
      <SurroundPortals
        portalName={CART_SUMMARY_BUTTON}
        portalProps={{ showSummary: onShowSummary }}
      >
        <Button color="cta" fullWidth onClick={onShowSummary} testId="cartSummaryButton">
          <I18n.Text string="cart.go_to_summary" />
          {total}
          <span className={classes.arrow} aria-hidden>
            <ChevronIcon />
          </span>
        </Button>
      </SurroundPortals>
    );
  }

  return (
    <SurroundPortals portalName={CART_CHECKOUT_BUTTON} portalProps={{ isActive }}>
      <Button href={CHECKOUT_PATH} color="cta" fullWidth disabled={!isActive}>
        <I18n.Text string="cart.checkout" />
        {total}
      </Button>
    </SurroundPortals>
  );
};

export default PaymentBarCheckoutButton;
