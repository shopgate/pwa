import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const OFFSET_PROPERTY = '--sheet-swipe-offset';
const DRAG_START = 5;
const CLOSE_RATIO = 0.3;
const CLOSE_VELOCITY = 0.5;

export const SWIPE_OFFSET = `var(${OFFSET_PROPERTY}, 0px)`;

interface Gesture {
  x: number;
  y: number;
  offset: number;
  dragging: boolean;
  /** The latest positions of the finger, to tell how fast it was at the end. */
  moves: { y: number; time: number }[];
}

/**
 * Tells whether the touched element or a parent of it inside the sheet is scrolled down.
 * @param target The touched element.
 * @param sheet The sheet element.
 * @returns Whether a swipe down has to scroll before it may move the sheet.
 */
const isScrolled = (target: EventTarget | null, sheet: HTMLElement) => {
  let element = target as Element | null;

  while (element && element !== sheet) {
    if (element.scrollTop > 0) {
      return true;
    }
    element = element.parentElement;
  }

  return false;
};

/**
 * Lets a bottom sheet follow a finger that pulls it down. Pulled far or fast enough it closes,
 * otherwise it moves back.
 * @param rootRef The element around the sheet, which stays mounted while the sheet is closed.
 * @param contentRef The content element inside the sheet.
 * @param enabled Whether the sheet can be closed right now.
 * @param onClose Called when a pull closes the sheet.
 */
export const useSwipeToClose = (
  rootRef: RefObject<HTMLElement>,
  contentRef: RefObject<HTMLElement>,
  enabled: boolean,
  onClose: () => void
) => {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const root = rootRef.current;

    if (!enabled || !root) {
      return undefined;
    }

    const getSheet = () => contentRef.current?.closest<HTMLElement>('.common__drawer') ?? null;
    let gesture: Gesture | null = null;

    getSheet()?.style.removeProperty(OFFSET_PROPERTY);

    const moveBack = (offset: number) => {
      const sheet = getSheet();

      if (!sheet) {
        return;
      }

      sheet.style.removeProperty(OFFSET_PROPERTY);
      sheet.style.transform = 'none';

      if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        sheet.animate?.([{ transform: `translateY(${offset}px)` }, { transform: 'none' }], {
          duration: 200,
          easing: 'ease-out',
        });
      }
    };

    const cancel = () => {
      if (gesture?.dragging) {
        moveBack(gesture.offset);
      }
      gesture = null;
    };

    const handleTouchStart = (event: TouchEvent) => {
      cancel();

      const sheet = getSheet();
      const [touch] = Array.from(event.touches);

      if (
        event.touches.length !== 1
        || !sheet
        || (event.target as Element).closest('.common__drawer') !== sheet
        || window.getComputedStyle(sheet).position !== 'fixed'
      ) {
        return;
      }

      gesture = {
        x: touch.clientX,
        y: touch.clientY,
        offset: 0,
        dragging: false,
        moves: [{
          y: touch.clientY,
          time: event.timeStamp,
        }],
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      const sheet = getSheet();

      if (!gesture || !sheet) {
        return;
      }

      const [touch] = Array.from(event.touches);

      if (!gesture.dragging) {
        const deltaX = Math.abs(touch.clientX - gesture.x);
        const deltaY = touch.clientY - gesture.y;

        if (Math.max(deltaX, Math.abs(deltaY)) < DRAG_START) {
          return;
        }

        if (deltaY <= deltaX || !event.cancelable || isScrolled(event.target, sheet)) {
          gesture = null;
          return;
        }

        gesture.dragging = true;
        gesture.y = touch.clientY;
        sheet.style.transform = `translateY(${SWIPE_OFFSET})`;
      }

      event.preventDefault();

      gesture.offset = Math.max(0, touch.clientY - gesture.y);
      gesture.moves = [...gesture.moves.slice(-2), {
        y: touch.clientY,
        time: event.timeStamp,
      }];
      sheet.style.setProperty(OFFSET_PROPERTY, `${gesture.offset}px`);
    };

    const handleTouchEnd = (event: TouchEvent) => {
      const sheet = getSheet();

      if (!gesture?.dragging || !sheet) {
        gesture = null;
        return;
      }

      const { moves, offset } = gesture;
      const velocity = (moves[moves.length - 1].y - moves[0].y)
        / Math.max(event.timeStamp - moves[0].time, 1);

      if (velocity > CLOSE_VELOCITY || offset > sheet.offsetHeight * CLOSE_RATIO) {
        gesture = null;
        onCloseRef.current();
        return;
      }

      cancel();
    };

    root.addEventListener('touchstart', handleTouchStart, { passive: true });
    root.addEventListener('touchmove', handleTouchMove, { passive: false });
    root.addEventListener('touchend', handleTouchEnd);
    root.addEventListener('touchcancel', cancel);

    return () => {
      root.removeEventListener('touchstart', handleTouchStart);
      root.removeEventListener('touchmove', handleTouchMove);
      root.removeEventListener('touchend', handleTouchEnd);
      root.removeEventListener('touchcancel', cancel);
    };
  }, [contentRef, enabled, rootRef]);
};
