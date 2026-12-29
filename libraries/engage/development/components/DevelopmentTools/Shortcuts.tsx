import { useSelector, useDispatch } from 'react-redux';
import { toggleInsets } from '@shopgate/engage/development/action-creators';
import { getAreSimulatedInsetsInjected } from '@shopgate/engage/development/selectors';
import { turnOffSimulatedDeviceFrame } from '../../helpers/simulatedDeviceFrame';
import { useShortcut } from './hooks';

/**
 * The Shortcuts component maps shortcuts to actions in development mode.
 */
const Shortcuts = () => {
  const dispatch = useDispatch();
  const areInsetsInjected = useSelector(getAreSimulatedInsetsInjected);

  useShortcut('ctrl+i', () => {
    const isFrameTurnedOff = turnOffSimulatedDeviceFrame(() => {
      dispatch(toggleInsets(false));
      window.location.reload();
    });

    if (isFrameTurnedOff) {
      return;
    }

    dispatch(toggleInsets(!areInsetsInjected));
  });

  return null;
};

export default Shortcuts;
