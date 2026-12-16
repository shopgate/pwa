import { useCallback } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

export const SLIDE_OUT_DURATION = 240;
const RETURN_AFTER = 1000;

const SLIDE_OUT: Keyframe[] = [
  {
    transform: 'none',
    easing: 'cubic-bezier(.3, .7, .3, 1)',
  },
  {
    transform: 'translateX(-100vw)',
    offset: SLIDE_OUT_DURATION / RETURN_AFTER,
  },
  { transform: 'translateX(-100vw)' },
];

/**
 * Slides an element off the left side of the screen. When the element is not removed, it comes back
 * by itself.
 * @returns A function that starts the animation.
 */
export const useSlideOut = () => {
  const reduceMotion = useReduceMotion();

  return useCallback((element?: Element | null) => {
    if (!reduceMotion) {
      element?.animate?.(SLIDE_OUT, { duration: RETURN_AFTER });
    }
  }, [reduceMotion]);
};
