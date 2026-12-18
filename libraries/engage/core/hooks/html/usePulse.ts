import { useCallback } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

const PULSE: Keyframe[] = [
  { transform: 'scale(1)' },
  {
    transform: 'scale(1.28)',
    offset: 0.35,
  },
  {
    transform: 'scale(0.94)',
    offset: 0.65,
  },
  { transform: 'scale(1)' },
];
const PULSE_DURATION = 420;

/**
 * Lets an element pulse once, e.g. an icon that was just selected.
 * @returns A function that starts the animation.
 */
export const usePulse = () => {
  const reduceMotion = useReduceMotion();

  return useCallback((element?: Element | null) => {
    if (!reduceMotion) {
      element?.animate?.(PULSE, {
        duration: PULSE_DURATION,
        easing: 'ease-out',
      });
    }
  }, [reduceMotion]);
};
