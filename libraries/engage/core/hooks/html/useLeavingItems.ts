import { useEffect, useState } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { SLIDE_OUT_DURATION } from './useSlideOut';

/**
 * Keeps showing the previous list while a removed item slides out, so that the removal itself
 * doesn't need to wait for the animation.
 * @param items The current items.
 * @returns The items to show.
 */
export const useLeavingItems = <T extends { id: string }>(items: T[]): T[] => {
  const reduceMotion = useReduceMotion();
  const [previousItems, setPreviousItems] = useState(() => [...items]);

  useEffect(() => {
    const snapshot = [...items];
    const timeout = setTimeout(() => setPreviousItems(snapshot), SLIDE_OUT_DURATION);

    return () => clearTimeout(timeout);
  }, [items]);

  const isLeaving = previousItems.some(({ id }) => !items.some(item => item.id === id));

  return isLeaving && !reduceMotion ? previousItems : items;
};
