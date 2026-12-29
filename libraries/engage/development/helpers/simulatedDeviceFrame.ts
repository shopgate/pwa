import MobileDetect from 'mobile-detect';
import { SIMULATED_DEVICES } from '../constants';
import type { SimulatedDevice } from '../types';

/**
 * Name of the frame that shows the page at the size of the simulated device.
 */
export const SIMULATED_DEVICE_FRAME_NAME = 'simulated-device';

/**
 * Event the page inside the frame sends to the page around it, to switch the safe area highlight.
 */
export const TOGGLE_HIGHLIGHT_EVENT = 'simulated-device-toggle-highlight';

/**
 * Event that switches the simulation off inside the frame, whose store has the current state.
 */
export const TURN_OFF_EVENT = 'simulated-device-turn-off';

const md = new MobileDetect(navigator.userAgent);

/**
 * Determines whether the page runs inside the frame of the simulated device.
 * @returns Whether it runs inside the frame.
 */
export const isInSimulatedDeviceFrame = () =>
  window.parent !== window && window.name === SIMULATED_DEVICE_FRAME_NAME;

/**
 * Determines whether the simulated device is shown in a frame. A mobile user agent means that the
 * window already has the size of a device, e.g. in the device toolbar of the developer tools.
 * @returns Whether a frame is used.
 */
export const canUseSimulatedDeviceFrame = () => window.parent === window && !md.mobile();

/**
 * Finds the device that has the size of the current window in one of its poses.
 * @returns The device, undefined when none matches.
 */
export const findDeviceByWindowSize = (): SimulatedDevice | undefined =>
  SIMULATED_DEVICES.find(({ portrait, landscape }) => [portrait, landscape].some(
    pose => pose?.viewport.width === window.innerWidth &&
      pose.viewport.height === window.innerHeight
  ));

/**
 * Switches off the simulation that is shown in a frame. Inside the frame or around it, the page
 * inside switches it off, so the page around it never writes its outdated state. When the page
 * inside can't be reached or doesn't reload the page around it within a second, the page around it
 * switches off by itself.
 * @param turnOffHere Switches the simulation off in the page around the frame and reloads it.
 * @returns Whether a frame was found.
 */
export const turnOffSimulatedDeviceFrame = (turnOffHere: () => void) => {
  if (isInSimulatedDeviceFrame()) {
    window.dispatchEvent(new Event(TURN_OFF_EVENT));
    return true;
  }

  const frame = document.querySelector<HTMLIFrameElement>(
    `iframe[name="${SIMULATED_DEVICE_FRAME_NAME}"]`
  );

  if (!frame) {
    return false;
  }

  try {
    frame.contentWindow?.dispatchEvent(new Event(TURN_OFF_EVENT));
    setTimeout(turnOffHere, 1000);
  } catch {
    turnOffHere();
  }

  return true;
};

/**
 * Loads the page around the frame again, which then shows the page without the frame.
 */
export const reloadParentPage = () => {
  window.parent.location.reload();
};
