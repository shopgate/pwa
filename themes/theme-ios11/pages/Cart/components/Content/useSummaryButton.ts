import {
  useCallback, useContext, useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import type { RefObject } from 'react';
import { ViewContext } from '@shopgate/engage/components';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

/** Long enough for the scrolling to end and for a second tap that belongs to the first one. */
const LOCK_DURATION_MS = 800;
const BAR_TRANSITION_MS = 300;
const TOLERANCE = 2;

export interface UseSummaryButtonParams {
  /** The list of the cart, whose height changes with the products. */
  cartRef: RefObject<HTMLElement>;
  /** The totals inside the summary. */
  totalsRef: RefObject<HTMLElement>;
  /** The headline of the summary. */
  headlineRef: RefObject<HTMLElement>;
  /** The content of the bar at the bottom. */
  barRef: RefObject<HTMLElement>;
  /** Whether the page has a bar at the bottom. */
  enabled: boolean;
}

/**
 * Decides whether the bar at the bottom leads to the summary or to the checkout. It leads to the
 * checkout as soon as the total in the summary is in view above the bar.
 * @param params The hook parameters.
 * @returns A function that scrolls to the summary, or null when the total is in view.
 */
export const useSummaryButton = (params: UseSummaryButtonParams) => {
  const {
    cartRef, totalsRef, headlineRef, barRef, enabled,
  } = params;
  const { contentRef } = useContext(ViewContext);
  const reduceMotion = useReduceMotion();
  const [isTotalInView, setIsTotalInView] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const barHeight = useRef(Infinity);
  const lockTimer = useRef<ReturnType<typeof setTimeout>>();

  /**
   * Compares the position of the total with the bar. While the bar is hidden, nothing changes.
   * Without totals, e.g. when an extension replaces the summary, there is nothing to scroll to.
   * Extensions can add content below the checkout button. The smallest height of the bar counts,
   * since the total would be covered again otherwise and the button would switch back.
   */
  const update = useCallback(() => {
    if (barRef.current) {
      const bottom = totalsRef.current?.getBoundingClientRect().bottom ?? 0;
      const bar = barRef.current.getBoundingClientRect();
      barHeight.current = Math.min(barHeight.current, bar.height);
      setIsTotalInView(bottom <= bar.bottom - barHeight.current + TOLERANCE);
    }
  }, [barRef, totalsRef]);

  useEffect(() => () => clearTimeout(lockTimer.current), []);

  useLayoutEffect(() => {
    if (enabled) {
      update();
    }
  }, [enabled, update]);

  useEffect(() => {
    const scrollContainer = contentRef?.current;

    if (!enabled || !scrollContainer) {
      return undefined;
    }

    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;

    /**
     * Schedules an update, and another one for when the bar has followed the tab bar.
     */
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
      clearTimeout(timer);
      timer = setTimeout(update, BAR_TRANSITION_MS);
    };

    const observer = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;

    if (cartRef.current) {
      observer?.observe(cartRef.current);
    }

    schedule();
    scrollContainer.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      observer?.disconnect();
      scrollContainer.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [cartRef, contentRef, enabled, update]);

  const showSummary = useCallback(() => {
    const scrollContainer = contentRef?.current;

    if (!scrollContainer) {
      return;
    }

    clearTimeout(lockTimer.current);
    setIsLocked(true);
    lockTimer.current = setTimeout(() => setIsLocked(false), LOCK_DURATION_MS);

    headlineRef.current?.focus({ preventScroll: true });
    scrollContainer.scrollTo({
      top: scrollContainer instanceof Window
        ? document.documentElement.scrollHeight
        : scrollContainer.scrollHeight,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  }, [contentRef, headlineRef, reduceMotion]);

  return isTotalInView && !isLocked ? null : showSummary;
};
