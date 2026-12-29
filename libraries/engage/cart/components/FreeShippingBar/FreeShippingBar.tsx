import { useRef } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useSelector } from 'react-redux';
import {
  Card, I18n, SurroundPortals, TickIcon,
} from '@shopgate/engage/components';
import { keyframes, makeStyles } from '@shopgate/engage/styles';
import { CART_FREE_SHIPPING_BAR } from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import { getCurrency } from '@shopgate/pwa-common-commerce/cart/selectors';
import { getFreeShipping, hasShippedProducts } from '../../freeShippingBar/selectors';
import type { FreeShipping } from '../../freeShippingBar/selectors';
import Burst from './Burst';
import { FILL_DURATION, useProgressAnimation } from './useProgressAnimation';

const { Text, Price } = I18n as unknown as {
  Text: ComponentType<{ string: string; className?: string; children?: ReactNode }>;
  Price: ComponentType<{
    forKey: string; price: number; currency: string; className?: string;
  }>;
};

const shine = keyframes({
  to: {
    transform: 'translateX(100%)',
  },
});

const enter = keyframes({
  from: {
    opacity: 0,
    transform: 'translateY(3px)',
  },
});

const pulse = keyframes({
  '35%': {
    transform: 'scale(1.28)',
  },
  '65%': {
    transform: 'scale(.94)',
  },
});

const useStyles = makeStyles({ name: 'FreeShippingBar' })(theme => ({
  root: {
    overflow: 'visible',
    padding: theme.spacing(1.5, 1.75),
    marginBottom: theme.spacing(1.5),
  },
  text: {
    display: 'flex',
    alignItems: 'center',
    minHeight: 24,
    '[data-celebration="filling"] > &': {
      animation: `${enter} 350ms ease-out`,
    },
  },
  strong: {
    fontWeight: theme.typography.fontWeightBold,
  },
  icon: {
    flexShrink: 0,
    display: 'flex',
    marginRight: 6,
    fontSize: 20,
    color: theme.palette.primary.main,
    '[data-celebration="burst"] &': {
      animation: `${pulse} 500ms ease-out`,
    },
  },
  track: {
    position: 'relative',
    height: 6,
    marginTop: theme.spacing(1),
    borderRadius: 3,
    background: theme.palette.background.emphasized,
  },
  fill: {
    position: 'relative',
    height: '100%',
    borderRadius: 3,
    overflow: 'hidden',
    background: theme.palette.primary.main,
    transition: 'width 450ms cubic-bezier(.3,.7,.3,1)',
    '[data-celebration] &': {
      transitionDuration: `${FILL_DURATION}ms`,
    },
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
    '[data-celebration="burst"] &::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, .75), transparent)',
      transform: 'translateX(-100%)',
      animation: `${shine} 600ms ease-out`,
    },
  },
}));

/**
 * The card with the text and the bar.
 * @returns The card.
 */
const FreeShippingBarContent = ({ missingAmount, progress }: FreeShipping) => {
  const { classes, cx } = useStyles();
  const trackRef = useRef<HTMLDivElement>(null);
  const currency = useSelector(getCurrency);
  const { drawnProgress, celebration } = useProgressAnimation(progress, trackRef);
  const isReached = progress === 100;

  return (
    <Card
      className={cx(classes.root, 'engage__free-shipping-bar')}
      {...isReached && { 'data-reached': 'true' }}
      {...celebration && { 'data-celebration': celebration }}
    >
      <div className={cx(classes.text, 'engage__free-shipping-bar__text')} aria-live="polite">
        {!isReached && (
          <Text string="cart.free_shipping_missing">
            <Price
              forKey="amount"
              price={missingAmount}
              currency={currency}
              className={classes.strong}
            />
          </Text>
        )}
        {isReached && (
          <>
            <span className={classes.icon} aria-hidden>
              <TickIcon />
            </span>
            <Text string="cart.free_shipping_reached" className={classes.strong} />
          </>
        )}
      </div>
      <div ref={trackRef} className={cx(classes.track, 'engage__free-shipping-bar__track')}>
        <div
          className={cx(classes.fill, 'engage__free-shipping-bar__fill')}
          style={{ width: `${drawnProgress}%` }}
        />
        {celebration === 'burst' && <Burst />}
      </div>
    </Card>
  );
};

/**
 * Shows above the products of the cart how much is missing until free shipping.
 * @returns The bar inside its portals, which also render while there is no bar.
 */
const FreeShippingBar = () => {
  const freeShipping = useSelector(getFreeShipping);
  const isShipped = useSelector(hasShippedProducts);
  const visibleFreeShipping = isShipped ? freeShipping : null;

  return (
    <SurroundPortals
      portalName={CART_FREE_SHIPPING_BAR}
      portalProps={visibleFreeShipping ? { ...visibleFreeShipping } : undefined}
    >
      {visibleFreeShipping && <FreeShippingBarContent {...visibleFreeShipping} />}
    </SurroundPortals>
  );
};

export default FreeShippingBar;
