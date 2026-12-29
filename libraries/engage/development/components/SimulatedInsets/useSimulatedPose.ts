import { useLayoutEffect } from 'react';
import { useMediaQuery } from '@shopgate/engage/styles';
import { applySimulatedInsetStyles, removeSimulatedInsetStyles } from '../../helpers/simulatedInsetStyles';
import type { SimulatedDevice, SimulatedPose } from '../../types';

/**
 * Determines the pose of the simulated device and keeps its CSS variables in the document.
 * @param device The simulated device, null while the simulation is off.
 * @returns The pose, null while the simulation is off.
 */
const useSimulatedPose = (device: SimulatedDevice | null): SimulatedPose | null => {
  const isLandscape = useMediaQuery('(orientation: landscape)');

  let pose: SimulatedPose | null = null;

  if (device) {
    pose = (isLandscape && device.landscape) || device.portrait;
  }

  useLayoutEffect(() => {
    if (!pose) {
      return undefined;
    }

    applySimulatedInsetStyles(pose);

    return removeSimulatedInsetStyles;
  }, [pose]);

  return pose;
};

export default useSimulatedPose;
