import { useState, useEffect } from 'react';
import type { CSSProperties } from 'react';
import { useSelector } from 'react-redux';
import { makeStyles } from '@shopgate/engage/styles';
import { getStatusBarStyleStorage } from '@shopgate/engage/development/selectors';
import type { SimulatedStatusPose, StatusBarStyle } from '../../types';
import type { SimulatedInsetProps } from './types';

const useStyles = makeStyles()(theme => ({
  container: {
    position: 'fixed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10000000,
    pointerEvents: 'none',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: 15.5,
    fontWeight: 600,
    lineHeight: '20px',
  },
  clickable: {
    '& > *': {
      pointerEvents: 'auto',
      cursor: 'pointer',
    },
  },
  styleLight: {
    color: 'white',
  },
  styleDark: {
    color: 'black',
  },
  styleNone: {
    color: 'transparent',
  },
  label: {
    position: 'relative',
    minWidth: 48,
    textAlign: 'center',
    whiteSpace: 'nowrap',
  },
  camera: {
    flexShrink: 0,
    background: 'black',
    width: 37,
    height: 37,
    marginBottom: 9,
    borderRadius: '50%',
  },
  ring: {
    position: 'relative',
    flexShrink: 0,
    width: 40,
    height: 40,
  },
  gap: {
    flexGrow: 1,
  },
  glass: {
    position: 'absolute',
    top: -2,
    right: 19,
    width: 111,
    height: 53,
    borderRadius: 27,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
  },
  glassDark: {
    backgroundColor: 'rgba(58, 58, 60, 0.5)',
  },
  island: {
    background: 'black',
    width: 125,
    height: 37,
    margin: theme.spacing(0, 6),
    borderRadius: 19,
    border: '1px solid rgba(255, 255, 255, 0.5)',
  },
}));

/**
 * Props for the SimulatedInsetTop component.
 */
export interface SimulatedInsetTopProps extends Partial<SimulatedInsetProps> {
  /**
   * The simulated pose.
   */
  pose: SimulatedStatusPose;
  /**
   * The style of the status elements, instead of the one the app last sent to the native app.
   */
  statusBarStyle?: StatusBarStyle['statusBarStyle'];
}

/**
 * Creates a human readable time string to mimic the iOS clock, which never shows AM or PM.
 * @returns The current time in a human readable format.
 */
const getTime = () => {
  const now = new Date();
  return now.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
};

/**
 * Determines whether a pose shows its status elements next to the app bar, as the Duo's inner
 * display does when held upright.
 * @param pose The simulated pose.
 * @returns Whether the status elements are in the top right corner.
 */
const hasCornerStatus = (pose: SimulatedStatusPose) => (
  pose.topBar.insetRight > pose.topBar.insetLeft
);

/**
 * Determines where a pose shows its status elements.
 * @param pose The simulated pose.
 * @returns The styles of the container around the status elements.
 */
const getPosition = (pose: SimulatedStatusPose): CSSProperties => {
  const { safeArea, topBar, sideBar } = pose;

  if (sideBar) {
    return {
      top: 0,
      right: sideBar.insetRight,
      width: sideBar.width,
      height: sideBar.insetTop,
      paddingTop: 30,
      flexDirection: 'column',
      justifyContent: 'flex-start',
      gap: 7,
    };
  }

  if (hasCornerStatus(pose)) {
    return {
      top: topBar.insetTop,
      right: 0,
      width: topBar.insetRight,
      height: topBar.height,
      paddingRight: 6,
      gap: 7,
    };
  }

  return {
    top: 0,
    left: 0,
    right: 0,
    height: safeArea.top,
    padding: '0 16px',
  };
};

const RING_RADIUS = 18.5;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;
const GAP_ANGLE = 127;
const WIFI_RADII = [4, 7.5, 11];
const GAP_DOTS = [[-9.7, 35.7], [-3.3, 38.3], [3.3, 38.3], [9.7, 35.7]];

/**
 * Props for the WifiRing component.
 */
interface WifiRingProps {
  /**
   * Class name of the ring.
   */
  className: string;
}

/**
 * Renders the Wi-Fi gauge of the status column: an arc that is open at the bottom, with the Wi-Fi
 * symbol inside and dots in the gap.
 */
const WifiRing = ({ className }: WifiRingProps) => (
  <svg className={className} viewBox="0 0 40 40" fill="currentColor">
    <circle
      cx={20}
      cy={20}
      r={RING_RADIUS}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeDasharray={`${RING_LENGTH * (1 - GAP_ANGLE / 360)} ${RING_LENGTH}`}
      transform={`rotate(${90 + GAP_ANGLE / 2} 20 20)`}
    />
    {WIFI_RADII.map((radius) => {
      const offset = radius * Math.SQRT1_2;

      return (
        <path
          key={radius}
          d={`M ${20 - offset} ${24 - offset} A ${radius} ${radius} 0 0 1 ${20 + offset} ${24 - offset}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      );
    })}
    <circle cx={20} cy={23.5} r={1.6} />
    {GAP_DOTS.map(([x, y]) => (
      <circle key={x} cx={20 + x} cy={y} r={1.3} fillOpacity={0.35} />
    ))}
  </svg>
);

/**
 * Renders the simulated iOS status elements, in development and in the theme editor of the admin.
 */
const SimulatedInsetTop = ({
  pose,
  statusBarStyle: statusBarStyleProp,
  ...attrs
}: SimulatedInsetTopProps) => {
  const { classes, cx } = useStyles();
  // State to hold the current time string for the status bar
  const [time, setTime] = useState(getTime());

  // Effect to update the time on regular intervals
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(getTime());
    }, 10 * 1000);

    return () => clearInterval(interval);
  }, []);

  const storage = useSelector(getStatusBarStyleStorage);
  const statusBarStyle = statusBarStyleProp ?? storage.statusBarStyle;
  const isAcrossTop = !pose.sideBar && !hasCornerStatus(pose);
  const hasGlass = !pose.sideBar && hasCornerStatus(pose) && statusBarStyle !== 'none';

  return (
    <div
      aria-hidden
      role="presentation"
      className={cx(classes.container, {
        [classes.clickable]: !!attrs.onClick,
        [classes.styleDark]: statusBarStyle === 'dark',
        [classes.styleLight]: statusBarStyle === 'light',
        [classes.styleNone]: statusBarStyle === 'none',
      })}
      style={getPosition(pose)}
      {...attrs}
    >
      {hasGlass && (
        <div
          className={cx(classes.glass, { [classes.glassDark]: statusBarStyle === 'light' })}
          data-testid="simulated-glass"
        />
      )}
      {pose.hasColumnCamera && <div className={classes.camera} />}
      <div className={classes.label}>{time}</div>
      {isAcrossTop && <div className={pose.hasIsland ? classes.island : classes.gap} />}
      {isAcrossTop
        ? <div className={classes.label}>5G</div>
        : <WifiRing className={classes.ring} />}
    </div>
  );
};

export default SimulatedInsetTop;
