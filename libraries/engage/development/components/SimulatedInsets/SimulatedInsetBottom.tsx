import { makeStyles } from '@shopgate/engage/styles';
import type { SimulatedInsetProps } from './types';

const useStyles = makeStyles()({
  container: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '8px 0',
    cursor: 'pointer',
    zIndex: 10000000,
  },
  handle: {
    width: 120,
    height: 3,
    borderRadius: 3,
    background: 'rgba(0, 0, 0, 0.4)',
    border: '1px solid rgba(255, 255, 255, 0.5)',
    boxSizing: 'content-box',
  },
});

/**
 * Renders a simulated iOS home indicator in development.
 */
const SimulatedInsetBottom = (attrs: SimulatedInsetProps) => {
  const { classes } = useStyles();

  return (
    <div
      aria-hidden
      role="presentation"
      className={classes.container}
      {...attrs}
    >
      <div className={classes.handle} />
    </div>
  );
};

export default SimulatedInsetBottom;
