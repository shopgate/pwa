import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toggleInsets } from '@shopgate/engage/development/action-creators';
import { makeStyles } from '@shopgate/engage/styles';
import { SIMULATED_DEVICES } from '../../constants';
import {
  SIMULATED_DEVICE_FRAME_NAME,
  TOGGLE_HIGHLIGHT_EVENT,
  turnOffSimulatedDeviceFrame,
} from '../../helpers/simulatedDeviceFrame';
import type { SimulatedDevice, SimulatedViewport } from '../../types';
import SimulatedInsetHighlight from './SimulatedInsetHighlight';

const SPACING = 16;
const CONTROL_HEIGHT = 28;
const BORDER_WIDTH = 4;

const useStyles = makeStyles()({
  root: {
    position: 'fixed',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: SPACING,
    padding: SPACING,
    overflow: 'hidden',
    zIndex: 10000000,
    background: '#d5d7db',
    color: '#1f2328',
    fontSize: 13,
    lineHeight: '20px',
  },
  bar: {
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: 6,
    whiteSpace: 'nowrap',
  },
  control: {
    height: CONTROL_HEIGHT,
    padding: '0 8px',
    border: '1px solid rgba(0, 0, 0, 0.25)',
    borderRadius: 4,
    background: 'white',
    color: 'inherit',
    font: 'inherit',
    cursor: 'pointer',
    outline: 0,
    '&[aria-pressed="true"]': {
      background: '#1f2328',
      color: 'white',
    },
    '[data-keyboard] > &:focus-visible': {
      outline: '2px solid #1f2328',
      outlineOffset: 1,
    },
  },
  device: {
    flexShrink: 0,
  },
  screen: {
    position: 'relative',
    transformOrigin: '0 0',
    boxSizing: 'content-box',
    padding: BORDER_WIDTH,
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      border: `${BORDER_WIDTH + 1}px solid #1f2328`,
      borderRadius: 44,
      pointerEvents: 'none',
    },
  },
  page: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: 44 - BORDER_WIDTH,
    transform: 'scale(1)',
  },
  frame: {
    display: 'block',
    width: '100%',
    height: '100%',
    border: 0,
  },
});

/**
 * Props for the SimulatedDeviceFrame component.
 */
export interface SimulatedDeviceFrameProps {
  /**
   * The device that is simulated first.
   */
  initialDevice: SimulatedDevice;
}

/**
 * Determines how much a device has to shrink to fit into the window, below the controls.
 * @param viewport The size of the device.
 * @returns The scale, 1 when the device fits.
 */
const getScale = (viewport: SimulatedViewport) => Math.min(
  1,
  (window.innerWidth - 2 * SPACING) / (viewport.width + 2 * BORDER_WIDTH),
  (window.innerHeight - 3 * SPACING - CONTROL_HEIGHT) / (viewport.height + 2 * BORDER_WIDTH)
);

/**
 * Renders the page in a frame that has exactly the size of the simulated device, with the controls
 * of the simulation above it.
 */
const SimulatedDeviceFrame = ({ initialDevice }: SimulatedDeviceFrameProps) => {
  const { classes } = useStyles();
  const dispatch = useDispatch();
  const [device, setDevice] = useState(initialDevice);
  const [isOnSide, setIsOnSide] = useState(false);
  const [isHighlightVisible, setIsHighlightVisible] = useState(false);
  const [isKeyboardUsed, setIsKeyboardUsed] = useState(false);
  const [, setWindowSize] = useState('');
  const [url] = useState(() => window.location.href);

  const pose = (isOnSide && device.landscape) || device.portrait;
  const { width, height } = pose.viewport;
  const scale = getScale(pose.viewport);

  useEffect(() => {
    /**
     * Renders the device again when the size of the window changes.
     */
    const handleResize = () => {
      setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
    };

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    /**
     * Switches the highlight after a click on a status element inside the frame.
     */
    const handleToggle = () => {
      setIsHighlightVisible(visible => !visible);
    };

    window.addEventListener(TOGGLE_HIGHLIGHT_EVENT, handleToggle);
    return () => window.removeEventListener(TOGGLE_HIGHLIGHT_EVENT, handleToggle);
  }, []);

  return (
    <div className={classes.root}>
      <div
        role="presentation"
        className={classes.bar}
        data-keyboard={isKeyboardUsed || undefined}
        onPointerDown={() => setIsKeyboardUsed(false)}
        onKeyUp={({ key }) => key === 'Tab' && setIsKeyboardUsed(true)}
      >
        <select
          aria-label="Simulated device"
          className={classes.control}
          value={device.id}
          onChange={({ target }) => {
            setDevice(SIMULATED_DEVICES.find(({ id }) => id === target.value) ?? device);
          }}
        >
          {SIMULATED_DEVICES.map(({ id, name }) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
        {device.landscape && (
          <button
            type="button"
            className={classes.control}
            onClick={() => setIsOnSide(!isOnSide)}
          >
            Rotate
          </button>
        )}
        <button
          type="button"
          className={classes.control}
          aria-pressed={isHighlightVisible}
          onClick={() => setIsHighlightVisible(!isHighlightVisible)}
        >
          Safe areas
        </button>
        <button
          type="button"
          className={classes.control}
          aria-label="Turn off simulation"
          title="Turn off simulation (Ctrl+I)"
          onClick={() => turnOffSimulatedDeviceFrame(() => {
            dispatch(toggleInsets(false));
            window.location.reload();
          })}
        >
          ✕
        </button>
        <span>
          {`${width} × ${height}${scale < 1 ? ` (${Math.round(scale * 100)} %)` : ''}`}
        </span>
      </div>
      <div
        className={classes.device}
        style={{
          width: (width + 2 * BORDER_WIDTH) * scale,
          height: (height + 2 * BORDER_WIDTH) * scale,
        }}
      >
        <div
          className={classes.screen}
          style={{
            width,
            height,
            transform: `scale(${scale})`,
          }}
        >
          <div className={classes.page}>
            <iframe
              name={SIMULATED_DEVICE_FRAME_NAME}
              title="Simulated device"
              src={url}
              className={classes.frame}
            />
            {isHighlightVisible && <SimulatedInsetHighlight pose={pose} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimulatedDeviceFrame;
