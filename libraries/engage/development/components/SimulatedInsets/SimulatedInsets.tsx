import type { ReactNode } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  getAreSimulatedInsetsInjected,
  getIsInsetHighlightVisible,
  getSimulatedDevice,
} from '@shopgate/engage/development/selectors';
import { toggleInsetHighlight } from '@shopgate/engage/development/action-creators';
import {
  canUseSimulatedDeviceFrame,
  isInSimulatedDeviceFrame,
  TOGGLE_HIGHLIGHT_EVENT,
} from '../../helpers/simulatedDeviceFrame';
import SimulatedDeviceFrame from './SimulatedDeviceFrame';
import SimulatedInsetBottom from './SimulatedInsetBottom';
import SimulatedInsetHighlight from './SimulatedInsetHighlight';
import SimulatedInsetTop from './SimulatedInsetTop';
import type { SimulatedInsetProps } from './types';
import useSimulatedDeviceFrame from './useSimulatedDeviceFrame';
import useSimulatedPose from './useSimulatedPose';

/**
 * Props for the SimulatedInsets component.
 */
export interface SimulatedInsetsProps {
  /**
   * The child components.
   */
  children: ReactNode;
}

/**
 * Simulates an iOS device in development mode. On a desktop browser the page is replaced by a frame
 * with the size of the device, which loads the page again. The page inside the frame, or the page
 * itself on mobile browsers, gets the insets and the status elements of the device.
 */
const SimulatedInsets = ({ children }: SimulatedInsetsProps) => {
  const dispatch = useDispatch();
  const isSimulated = useSelector(getAreSimulatedInsetsInjected);
  const device = useSelector(getSimulatedDevice);
  const highlightInset = useSelector(getIsInsetHighlightVisible);
  const showFrame = isSimulated && canUseSimulatedDeviceFrame();
  const pose = useSimulatedPose(isSimulated && !showFrame ? device : null);

  useSimulatedDeviceFrame();

  if (showFrame) {
    return <SimulatedDeviceFrame initialDevice={device} />;
  }

  const attrs: SimulatedInsetProps = {
    title: 'Show or hide the safe areas',
    onClick: () => {
      if (isInSimulatedDeviceFrame()) {
        window.parent.dispatchEvent(new Event(TOGGLE_HIGHLIGHT_EVENT));
      } else {
        dispatch(toggleInsetHighlight(!highlightInset));
      }
    },
  };

  return (
    <>
      {pose && <SimulatedInsetTop pose={pose} {...attrs} />}
      {children}
      {pose && highlightInset && !isInSimulatedDeviceFrame() && (
        <SimulatedInsetHighlight pose={pose} />
      )}
      {pose?.hasHomeIndicator && <SimulatedInsetBottom {...attrs} />}
    </>
  );
};

export default SimulatedInsets;
