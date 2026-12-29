import { keyframes, makeStyles } from '@shopgate/engage/styles';

const SPARKS = Array.from({ length: 12 }, (_, index) => index);

const spark = keyframes({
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

const useStyles = makeStyles({ name: 'FreeShippingBurst' })(theme => ({
  root: {
    position: 'absolute',
    top: '50%',
    right: 2,
    pointerEvents: 'none',
  },
  spark: {
    position: 'absolute',
    top: -1,
    left: -1,
    width: 2,
    height: 7,
    borderRadius: 1,
    background: theme.palette.primary.main,
    animation: `${spark} 750ms cubic-bezier(.15,.7,.3,1) both`,
    '&:nth-of-type(3n + 2)': {
      background: theme.palette.secondary.main,
    },
    '&:nth-of-type(3n)': {
      width: 3,
      height: 3,
      borderRadius: '50%',
      background: theme.palette.warning.main,
    },
  },
}));

/**
 * The sparks at the end of the free shipping bar.
 * @returns The sparks, which fly once and disappear.
 */
const Burst = () => {
  const { classes, cx } = useStyles();

  return (
    <span className={cx(classes.root, 'engage__free-shipping-bar__burst')} aria-hidden>
      {SPARKS.map(index => (
        <span
          key={index}
          className={classes.spark}
          style={{
            '--spark-angle': `${index * 30 + 8}deg`,
            '--spark-distance': index % 2 ? '22px' : '16px',
            animationDelay: `${(index % 3) * 40}ms`,
          } as React.CSSProperties}
        />
      ))}
    </span>
  );
};

export default Burst;
