import { forwardRef } from 'react';
import { makeStyles, getBarClearance } from '@shopgate/engage/styles';
import { SurroundPortals } from '@shopgate/engage/components';
import { CART_PAYMENT_BAR } from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import PaymentBarTotals from './PaymentBarTotals';
import PaymentBarCheckoutButton from './PaymentBarCheckoutButton';

export interface PaymentBarContentProps {
  /** Whether the total lines show separators. */
  showSeparator?: boolean;
  /** Whether a surrounding footer bar provides background, shadow and the bottom inset. */
  embedded?: boolean;
  /** Whether only the button is rendered. */
  checkoutOnly?: boolean;
  /** Whether the label of the button carries the grand total. */
  showTotal?: boolean;
  /** Scrolls to the summary. While it is set, the button does this instead of the checkout. */
  onShowSummary?: (() => void) | null;
}

const useStyles = makeStyles()(theme => ({
  wrapper: {
    background: theme.palette.background.surface,
    boxShadow: '0 -4px 5px -2px rgba(0, 0, 0, 0.1)',
    position: 'relative',
    zIndex: 2,
    paddingBottom: theme.layout.safeArea.bottom,
    paddingLeft: getBarClearance(theme.layout, 'bottomBar', 'left'),
    paddingRight: getBarClearance(theme.layout, 'bottomBar', 'right'),
  },
  checkoutButton: {
    display: 'flex',
    justifyContent: 'flex-end',
    flexDirection: 'column',
  },
  checkoutButtonContainer: {
    background: theme.palette.background.surface,
    alignItems: 'center',
    padding: theme.spacing(1),
    position: 'relative',
    zIndex: 2,
  },
  embeddedButtonContainer: {
    background: 'transparent',
  },
}));

/**
 * The PaymentBarContent component.
 * @returns The payment bar content.
 */
const PaymentBarContent = forwardRef<HTMLDivElement, PaymentBarContentProps>(({
  showSeparator = true,
  embedded = false,
  checkoutOnly = false,
  showTotal = checkoutOnly,
  onShowSummary = null,
}, ref) => {
  const { classes, cx } = useStyles();
  return (
    <div ref={ref} className={cx({ [classes.wrapper]: !embedded }, 'theme__cart__payment-bar')}>
      <SurroundPortals portalName={CART_PAYMENT_BAR}>
        {!checkoutOnly && <PaymentBarTotals showSeparator={showSeparator} />}
        <div
          className={cx(classes.checkoutButtonContainer, {
            [classes.embeddedButtonContainer]: embedded,
          })}
        >
          <div className={classes.checkoutButton}>
            <PaymentBarCheckoutButton showTotal={showTotal} onShowSummary={onShowSummary} />
          </div>
        </div>
      </SurroundPortals>
    </div>
  );
});

PaymentBarContent.displayName = 'PaymentBarContent';

export default PaymentBarContent;
