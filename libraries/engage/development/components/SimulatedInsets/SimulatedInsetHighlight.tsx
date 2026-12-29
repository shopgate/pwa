import { makeStyles } from '@shopgate/engage/styles';
import type { SimulatedPose } from '../../types';

const useStyles = makeStyles()({
  root: {
    '& > *': {
      position: 'fixed',
      boxSizing: 'border-box',
      zIndex: 10000000,
      pointerEvents: 'none',
    },
  },
  inset: {
    background: 'rgba(255, 0, 0, 0.5)',
  },
});

/**
 * Props for the SimulatedInsetHighlight component.
 */
export interface SimulatedInsetHighlightProps {
  /**
   * The simulated pose.
   */
  pose: SimulatedPose;
}

/**
 * Highlights the safe area insets of a simulated pose.
 */
const SimulatedInsetHighlight = ({ pose }: SimulatedInsetHighlightProps) => {
  const { classes } = useStyles();
  const {
    top, right, bottom, left,
  } = pose.safeArea;

  return (
    <div aria-hidden className={classes.root}>
      <div
        className={classes.inset}
        style={{
          top: 0,
          left: 0,
          right: 0,
          height: top,
        }}
      />
      <div
        className={classes.inset}
        style={{
          bottom: 0,
          left: 0,
          right: 0,
          height: bottom,
        }}
      />
      <div
        className={classes.inset}
        style={{
          left: 0,
          top,
          bottom,
          width: left,
        }}
      />
      <div
        className={classes.inset}
        style={{
          right: 0,
          top,
          bottom,
          width: right,
        }}
      />
    </div>
  );
};

export default SimulatedInsetHighlight;
