import type { ComponentType, Ref } from 'react';
import { useSelector } from 'react-redux';
import { Card, SurroundPortals, Typography } from '@shopgate/engage/components';
import {
  CART_COUPON_FIELD, CART_SUMMARY, PaymentBarContent, PaymentBarTotals,
} from '@shopgate/engage/cart';
import { i18n } from '@shopgate/engage/core/helpers';
import { getCardSettings } from '@shopgate/engage/settings/selectors/appSettings';
import { makeStyles } from '@shopgate/engage/styles';
import CouponField from '../CouponField';
import UntypedFooter from '../Footer';

const Footer = UntypedFooter as unknown as ComponentType;

export const SUMMARY_WIDTH = 380;

export interface SummaryProps {
  /** Sticks next to the items and holds the checkout button. */
  sidebar?: boolean;
  headlineRef?: Ref<HTMLHeadingElement>;
  totalsRef?: Ref<HTMLDivElement>;
  /** Called when the coupon field gains or loses focus. */
  onCouponFocus?: (isFocused: boolean) => void;
}

const useStyles = makeStyles()(theme => ({
  root: {
    width: '100%',
    '&[data-sidebar]': {
      position: 'sticky',
      top: theme.spacing(1.5),
    },
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    '[data-sidebar] > &': {
      maxHeight: `calc(var(--vh-100) - var(--app-bar-height, 0px) - max(var(--tabbar-height, 0px), ${theme.layout.safeArea.bottom}) - ${theme.spacing(3)}px)`,
    },
  },
  body: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    alignContent: 'start',
    gap: theme.spacing(1.5),
    padding: 14,
    '[data-sidebar] &': {
      minHeight: 0,
      overflowY: 'auto',
    },
    '[data-flat] &': {
      paddingLeft: 0,
      paddingRight: 0,
    },
    '& .ui-shared__tax-disclaimer': {
      padding: 0,
    },
    '& .theme__cart__supplemental-content': {
      padding: '0 !important',
    },
  },
  headline: {
    outline: 'none',
  },
  totals: {
    padding: 0,
  },
  button: {
    flexShrink: 0,
    padding: theme.spacing(0, 0.75, 0.75),
  },
}));

/**
 * The cart summary with the coupon field and the totals. As a sidebar it also holds the checkout
 * button, which stays visible while the rest of the card scrolls.
 * @returns The summary.
 */
const Summary = ({
  sidebar = false, headlineRef, totalsRef, onCouponFocus,
}: SummaryProps) => {
  const { classes, cx } = useStyles();
  const isFlat = useSelector(getCardSettings).style === 'flat';

  return (
    <aside
      className={cx(classes.root, 'theme__cart__summary')}
      data-sidebar={sidebar || undefined}
      data-flat={isFlat || undefined}
    >
      <Card className={classes.card}>
        <div className={classes.body}>
          <SurroundPortals portalName={CART_SUMMARY}>
            <Typography
              ref={headlineRef}
              variant="h3"
              component="h2"
              className={classes.headline}
              tabIndex={-1}
            >
              {i18n.text('checkout.summary.headline')}
            </Typography>
            <SurroundPortals portalName={CART_COUPON_FIELD}>
              <CouponField onFocus={onCouponFocus} />
            </SurroundPortals>
            <div ref={totalsRef}>
              <PaymentBarTotals showSeparator={false} className={classes.totals} />
            </div>
            <Footer />
          </SurroundPortals>
        </div>
        {sidebar && (
          <div className={classes.button}>
            <PaymentBarContent embedded checkoutOnly showTotal={false} />
          </div>
        )}
      </Card>
    </aside>
  );
};

export default Summary;
