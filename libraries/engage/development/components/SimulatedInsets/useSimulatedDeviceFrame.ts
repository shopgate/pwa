import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getCurrentRoute } from '@shopgate/pwa-common/selectors/router';
import { toggleInsets } from '@shopgate/engage/development/action-creators';
import {
  findDeviceByWindowSize,
  isInSimulatedDeviceFrame,
  reloadParentPage,
  TURN_OFF_EVENT,
} from '../../helpers/simulatedDeviceFrame';

/**
 * Connects the page inside the frame of the simulated device with the page around it. The page
 * inside has its own store, so it picks the device by the size of the frame. In return it puts its
 * url into the address bar, which keeps the current page on a reload, and switches the simulation
 * off for both.
 */
const useSimulatedDeviceFrame = () => {
  const dispatch = useDispatch();
  const route = useSelector(getCurrentRoute);

  useEffect(() => {
    if (!isInSimulatedDeviceFrame()) {
      return undefined;
    }

    /**
     * Simulates the device the frame has the size of.
     */
    const updateDevice = () => {
      const device = findDeviceByWindowSize();

      if (device) {
        dispatch(toggleInsets(true, device.id));
      }
    };

    /**
     * Switches the simulation off and shows the page without the frame.
     */
    const turnOff = () => {
      dispatch(toggleInsets(false));
      reloadParentPage();
    };

    updateDevice();
    window.addEventListener('resize', updateDevice);
    window.addEventListener(TURN_OFF_EVENT, turnOff);

    return () => {
      window.removeEventListener('resize', updateDevice);
      window.removeEventListener(TURN_OFF_EVENT, turnOff);
    };
  }, [dispatch]);

  useEffect(() => {
    if (route && isInSimulatedDeviceFrame()) {
      const { history } = window.parent;

      history.replaceState(history.state, '', window.location.href);
    }
  }, [route]);
};

export default useSimulatedDeviceFrame;
