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
const PULSE_TIMING: KeyframeAnimationOptions = {
  duration: 420,
  easing: 'ease-out',
};

/**
 * Lets an element pulse once, e.g. an icon that was just selected.
 * @param keyframes The keyframes of the pulse, a gentle one by default.
 * @param timing The duration and easing of the pulse.
 * @returns A function that starts the animation.
 */
export const usePulse = (keyframes = PULSE, timing = PULSE_TIMING) => {
  const reduceMotion = useReduceMotion();

  return useCallback((element?: Element | null) => {
    if (!reduceMotion) {
      element?.animate?.(keyframes, timing);
    }
  }, [keyframes, reduceMotion, timing]);
};
