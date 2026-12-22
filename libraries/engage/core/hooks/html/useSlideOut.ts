import { useCallback } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useMediaQuery } from '@shopgate/engage/styles';

export const SLIDE_OUT_DURATION = 240;
const RETURN_AFTER = 1000;

const FULL_WIDTH = 'translateX(-100%)';
const TILE_WIDTH = 'translateX(max(-100%, -240px))';

const getSlideOut = (transform: string): Keyframe[] => [
  {
    transform: 'none',
    opacity: 1,
    easing: 'cubic-bezier(.3, .7, .3, 1)',
  },
  {
    transform,
    opacity: 0,
    offset: SLIDE_OUT_DURATION / RETURN_AFTER,
  },
  {
    transform,
    opacity: 0,
  },
];

/**
 * Slides an element out to the left by its own width and fades it out. On tablets it moves no
 * further than a tile in a grid, so that a wide row isn't faster than a tile. When the element is
 * not removed, it comes back by itself.
 * @returns A function that starts the animation.
 */
export const useSlideOut = () => {
  const reduceMotion = useReduceMotion();
  const isWide = useMediaQuery(theme => theme.breakpoints.up('md'));

  return useCallback((element?: Element | null) => {
    if (!reduceMotion) {
      element?.animate?.(
        getSlideOut(isWide ? TILE_WIDTH : FULL_WIDTH),
        { duration: RETURN_AFTER }
      );
    }
  }, [isWide, reduceMotion]);
};
