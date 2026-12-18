import { useCallback } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

export const SLIDE_OUT_DURATION = 240;
const RETURN_AFTER = 1000;

const SLIDE_OUT: Keyframe[] = [
  {
    transform: 'none',
    opacity: 1,
    easing: 'cubic-bezier(.3, .7, .3, 1)',
  },
  {
    transform: 'translateX(-100%)',
    opacity: 0,
    offset: SLIDE_OUT_DURATION / RETURN_AFTER,
  },
  {
    transform: 'translateX(-100%)',
    opacity: 0,
  },
];

/**
 * Slides an element out to the left by its own width and fades it out, so that a full width row
 * and a tile in a grid leave alike. When the element is not removed, it comes back by itself.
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
