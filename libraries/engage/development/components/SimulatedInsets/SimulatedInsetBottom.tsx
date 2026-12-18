import { makeStyles } from '@shopgate/engage/styles';
import type { SimulatedInsetProps } from './types';

const useStyles = makeStyles()({
  container: {
    position: 'fixed',
    bottom: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '8px 0',
    pointerEvents: 'none',
    zIndex: 10000000,
  },
  clickable: {
    pointerEvents: 'auto',
    cursor: 'pointer',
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
 * Renders a simulated iOS home indicator, in development and in the theme editor of the admin.
 */
const SimulatedInsetBottom = (attrs: Partial<SimulatedInsetProps>) => {
  const { classes, cx } = useStyles();

  return (
    <div
      aria-hidden
      role="presentation"
      className={cx(classes.container, { [classes.clickable]: !!attrs.onClick })}
      {...attrs}
    >
      <div className={classes.handle} />
    </div>
  );
};

export default SimulatedInsetBottom;
