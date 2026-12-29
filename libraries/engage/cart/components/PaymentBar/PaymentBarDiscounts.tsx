import { useContext } from 'react';
import { useSelector } from 'react-redux';
import { SurroundPortals, CartTotalLine } from '@shopgate/engage/components';
import { useIsShown } from '@shopgate/engage/core/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import { CART_PAYMENT_BAR_TOTALS_DISCOUNTS } from '@shopgate/pwa-common-commerce/cart';
import { getDiscounts } from '@shopgate/pwa-common-commerce/cart/selectors';
import { CartContext } from '../../cart.context';
import { AnimatedTotalLine } from './AnimatedTotalLine';

export interface PaymentBarDiscountsProps {
  showSeparator?: boolean;
  className?: string | null;
}

interface Discount {
  label: string;
  amount: number;
}

const useStyles = makeStyles()({
  spacer: {
    width: 27,
    order: 1,
    flexShrink: 0,
  },
});

/**
 * The Discounts component.
 * @returns The rendered component or null.
 */
function PaymentBarDiscounts({ showSeparator = true, className = null }: PaymentBarDiscountsProps) {
  const { classes } = useStyles();
  const discounts: Discount[] | null = useSelector(getDiscounts);
  const { currency, isLoading, hasPromotionCoupons } = useContext(CartContext);
  const isShown = useIsShown();

  if (!discounts) {
    return null;
  }

  return (
    <SurroundPortals portalName={CART_PAYMENT_BAR_TOTALS_DISCOUNTS}>
      {discounts.map(({ label, amount }, index) => (
        <AnimatedTotalLine
          key={`discount-${label}-${discounts.slice(0, index).filter(entry => entry.label === label).length}`}
          isListShown={isShown}
          type="discount"
          isDisabled={isLoading}
          className={className}
        >
          <CartTotalLine.Label
            label={label ? 'cart.discount_with_label' : 'cart.discount'}
            labelParams={{ label }}
            showSeparator={showSeparator}
          />
          <CartTotalLine.Amount amount={-amount} currency={currency} />
          {hasPromotionCoupons && (
            <CartTotalLine.Spacer className={classes.spacer} />
          )}
        </AnimatedTotalLine>
      ))}
    </SurroundPortals>
  );
}

export default PaymentBarDiscounts;
