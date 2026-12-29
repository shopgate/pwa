import {
  useLayoutEffect, useRef, useState,
} from 'react';
import type { RefObject } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { setFreeShippingBarProgress } from '../../freeShippingBar/actions';
import { getShownFreeShippingProgress } from '../../freeShippingBar/selectors';

export const FILL_DURATION = 700;
const BURST_LEAD = 60;

/** `filling` until the full bar is reached for the first time, then `burst`. */
export type Celebration = 'filling' | 'burst' | null;

/**
 * Moves the bar from the progress the customer saw last to the current one, and celebrates when
 * free shipping is reached.
 * @param progress The current progress in percent.
 * @param trackRef The element that contains the bar.
 * @returns The progress to draw and the state of the celebration.
 */
export const useProgressAnimation = (progress: number, trackRef: RefObject<HTMLElement>) => {
  const dispatch = useDispatch();
  const reduceMotion = useReduceMotion();
  const storedProgress = useSelector(getShownFreeShippingProgress);
  const shownProgress = useRef(storedProgress);
  const [drawnProgress, setDrawnProgress] = useState(storedProgress);
  const [celebration, setCelebration] = useState<Celebration>(null);

  useLayoutEffect(() => {
    const isNewlyReached = progress === 100 && shownProgress.current < 100;

    trackRef.current?.getBoundingClientRect();
    shownProgress.current = progress;
    setDrawnProgress(progress);
    dispatch(setFreeShippingBarProgress(progress));

    if (!isNewlyReached || reduceMotion) {
      setCelebration(null);
      return undefined;
    }

    setCelebration('filling');
    const timer = setTimeout(() => setCelebration('burst'), FILL_DURATION - BURST_LEAD);

    return () => clearTimeout(timer);
  }, [dispatch, progress, reduceMotion, trackRef]);

  return {
    drawnProgress,
    celebration,
  };
};
