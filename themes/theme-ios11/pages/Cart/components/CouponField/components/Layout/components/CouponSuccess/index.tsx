import type { CSSProperties } from 'react';
import { AddedTick } from '@shopgate/engage/product/components/AddedTick';
import { i18n } from '@shopgate/engage/core/helpers';
import { keyframes, makeStyles } from '@shopgate/engage/styles';

const SPARKS = Array.from({ length: 16 }, (_, index) => ({
  angle: (index * 22.5) + 8,
  distance: index % 2 ? 32 : 21,
  delay: 180 + ((index % 3) * 50),
  shade: index % 3,
}));

const fadeIn = keyframes({
  from: {
    opacity: 0,
  },
});

const popTick = keyframes({
  '0%': {
    opacity: 0,
    transform: 'scale(0) rotate(-45deg)',
  },
  '50%': {
    opacity: 1,
    transform: 'scale(1.45) rotate(8deg)',
  },
  '75%': {
    transform: 'scale(.9) rotate(-4deg)',
  },
  '100%': {
    transform: 'none',
  },
});

const pulse = keyframes({
  '0%': {
    opacity: 0.7,
    transform: 'scale(.3)',
  },
  '100%': {
    opacity: 0,
    transform: 'scale(1.9)',
  },
});

const burst = keyframes({
  '0%': {
    opacity: 0,
    transform: 'rotate(var(--spark-angle)) translateY(-3px) scaleY(.4)',
  },
  '20%': {
    opacity: 1,
  },
  '100%': {
    opacity: 0,
    transform: 'rotate(var(--spark-angle)) translateY(calc(-1 * var(--spark-distance))) scaleY(1)',
  },
});

const useStyles = makeStyles({ name: 'CouponSuccess' })(theme => ({
  root: {
    position: 'absolute',
    top: 14,
    right: 0,
    bottom: theme.spacing(2) + 7,
    left: 0,
    display: 'flex',
    justifyContent: 'space-between',
    color: theme.palette.success.main,
    fontSize: theme.typography.body1.fontSize,
    fontWeight: theme.typography.fontWeightMedium,
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      background: 'currentColor',
      opacity: 0.12,
      animation: `${fadeIn} 300ms ease-out`,
    },
    '@media (prefers-reduced-motion: reduce)': {
      '&::before, & *, & *::before': {
        animation: 'none !important',
      },
    },
  },
  text: {
    position: 'relative',
    marginTop: 10,
    lineHeight: '19px',
    animation: `${fadeIn} 300ms ease-out`,
  },
  icon: {
    position: 'relative',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    fontSize: theme.components.icon.medium,
    '&::before': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      borderRadius: '50%',
      border: '2px solid currentColor',
      opacity: 0,
      animation: `${pulse} 700ms ease-out 200ms`,
    },
  },
  tick: {
    animation: `${popTick} 600ms ease-out 120ms backwards`,
  },
  spark: {
    position: 'absolute',
    top: 'calc(50% - 4px)',
    left: 'calc(50% - 1.5px)',
    width: 3,
    height: 8,
    borderRadius: 2,
    opacity: 0,
    background: theme.palette.success.main,
    animation: `${burst} 850ms cubic-bezier(.15, .7, .3, 1) var(--spark-delay)`,
    '&[data-shade="1"]': {
      background: theme.palette.success.light,
    },
    '&[data-shade="2"]': {
      background: theme.palette.success.dark,
    },
  },
}));

/**
 * The confirmation that covers the coupon field for a moment after a coupon was accepted.
 * @returns The confirmation.
 */
const CouponSuccess = () => {
  const { classes, cx } = useStyles();

  return (
    <div className={cx(classes.root, 'theme__cart__coupon-success')} role="status">
      <span className={classes.text}>{i18n.text('cart.coupon_was_added')}</span>
      <span className={classes.icon} aria-hidden>
        {SPARKS.map(({
          angle, distance, delay, shade,
        }) => (
          <span
            key={angle}
            className={classes.spark}
            data-shade={shade}
            style={{
              '--spark-angle': `${angle}deg`,
              '--spark-distance': `${distance}px`,
              '--spark-delay': `${delay}ms`,
            } as CSSProperties}
          />
        ))}
        <AddedTick className={classes.tick} />
      </span>
    </div>
  );
};

export default CouponSuccess;
