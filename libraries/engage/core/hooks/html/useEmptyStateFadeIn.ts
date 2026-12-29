import { useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

const RISE: Keyframe[] = [
  {
    opacity: 0,
    transform: 'translateY(8px)',
  },
  {
    opacity: 1,
    transform: 'none',
  },
];
const RISE_DURATION = 280;

/**
 * Lets an empty state fade in when it replaces the last item. It shows at once on a page that was
 * already empty.
 * @param hasItems Whether there are items.
 * @returns The ref for the element of the empty state.
 */
export const useEmptyStateFadeIn = <T extends HTMLElement>(hasItems: boolean): RefObject<T> => {
  const reduceMotion = useReduceMotion();
  const emptyStateRef = useRef<T>(null);
  const hadItemsRef = useRef(hasItems);

  useLayoutEffect(() => {
    if (hasItems) {
      hadItemsRef.current = true;
    } else if (hadItemsRef.current && emptyStateRef.current) {
      hadItemsRef.current = false;

      if (!reduceMotion) {
        emptyStateRef.current.animate?.(RISE, {
          duration: RISE_DURATION,
          easing: 'ease-out',
        });
      }
    }
  });

  return emptyStateRef;
};
