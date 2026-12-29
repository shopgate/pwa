import {
  useCallback, useEffect, useLayoutEffect, useRef, useState,
} from 'react';
import type { AnimationEvent, MouseEvent, PointerEvent } from 'react';
import { DRAG, PRESS } from '../../motion';
import { toTabBarBox } from './measure';

const HIGHLIGHT_SELECTOR = '.theme__tab-bar__highlight';

/**
 * A running press.
 */
interface Press {
  /**
   * The id of the pressing pointer.
   */
  pointerId: number;
  /**
   * Horizontal position of the pointer when the press started, in px.
   */
  startX: number;
  /**
   * Vertical position of the pointer when the press started, in px.
   */
  startY: number;
}

/**
 * The event handlers of the tab bar.
 */
interface PressHandlers {
  /**
   * Starts a press.
   */
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  /**
   * Lets the highlight follow the pointer.
   */
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  /**
   * Ends a press and opens the tab at the pointer.
   */
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  /**
   * Ends a press without opening a tab.
   */
  onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
  /**
   * Ends a press without opening a tab.
   */
  onPointerLeave: (event: PointerEvent<HTMLElement>) => void;
  /**
   * Drops the click of the browser after a press, since the press already opens the tab.
   */
  onClickCapture: (event: MouseEvent<HTMLElement>) => void;
  /**
   * Cleans up after the animations of a release.
   */
  onAnimationEnd: (event: AnimationEvent<HTMLElement>) => void;
}

/**
 * The tab the user presses.
 */
interface PressedTab {
  /**
   * The element of the pressed tab, null when no tab is pressed.
   */
  pressedTab: HTMLElement | null;
  /**
   * Whether the highlight is lifted.
   */
  isLifted: boolean;
  /**
   * The event handlers of the tab bar.
   */
  pressHandlers: PressHandlers;
}

/**
 * The movement of the highlight while dragging.
 */
interface Drag {
  /**
   * Moves the highlight to the pointer and returns the tab there, or the closest one when the
   * pointer is outside of the tab bar.
   */
  moveTo: (event: PointerEvent<HTMLElement>) => HTMLElement;
  /**
   * Lets the highlight return to its tab.
   */
  stop: () => void;
}

/**
 * Keeps the current zoom of the tab bar as the start of its next animation. The computed style is the
 * only place where Safari returns the zoom of a running animation.
 * @param tabBar The tab bar element.
 */
const keepZoom = (tabBar: HTMLElement) => {
  tabBar.style.setProperty('--tab-bar-zoom', `${parseFloat(getComputedStyle(tabBar).scale) || 1}`);
};

/**
 * Creates the movement of the highlight while dragging. The highlight catches up with the pointer
 * over a few frames, with one position per frame, and stays between the first and the last tab. The
 * faster it moves, the more it stretches, and it swings back to its shape like a spring. It moves
 * without rendering, since that is too slow to do for every frame.
 * @param tabBar The tab bar element.
 * @returns The movement, or null without a highlight.
 */
const createDrag = (tabBar: HTMLElement): Drag | null => {
  const highlight = tabBar.querySelector<HTMLElement>(HIGHLIGHT_SELECTOR);

  if (!highlight) {
    return null;
  }

  const isVertical = tabBar.getAttribute('aria-orientation') === 'vertical';
  const property = `--tab-bar-drag-${isVertical ? 'y' : 'x'}`;

  /**
   * @param element An element inside the tab bar.
   * @returns Its start and size along the tab bar, in px.
   */
  const measure = (element: HTMLElement) => {
    const {
      x, y, width, height,
    } = toTabBarBox(tabBar, element.getBoundingClientRect());

    return {
      element,
      start: isVertical ? y : x,
      size: isVertical ? height : width,
    };
  };

  const tabs = Array.from(tabBar.querySelectorAll<HTMLElement>('[role="tab"]'))
    .map(measure)
    .filter(({ size }) => size > 0);
  const starts = tabs.map(({ start }) => start);
  let position = measure(highlight).start;
  let target = position;
  let stretch = 0;
  let stretchSpeed = 0;
  let frame = 0;

  /**
   * Applies the current position and shape to the highlight.
   */
  const apply = () => {
    const scale = [1 + stretch, 1 - stretch];

    highlight.style.setProperty(property, `${position}px`);
    highlight.style.setProperty('--tab-bar-scale', (isVertical ? scale.reverse() : scale).join(' '));
  };

  /**
   * Moves the highlight closer to the target until it's there and has its normal shape.
   */
  const step = () => {
    const distance = target - position;
    const targetStretch = Math.min(Math.abs(distance) * DRAG.stretchPerPx, DRAG.maxStretch);

    position = Math.abs(distance) < 0.5 ? target : position + distance * DRAG.catchUp;
    stretchSpeed = (stretchSpeed + (targetStretch - stretch) * DRAG.tension) * DRAG.damping;
    stretch += stretchSpeed;

    const isAtRest = position === target && Math.abs(stretch) + Math.abs(stretchSpeed) < 0.002;

    stretch = isAtRest ? 0 : stretch;
    apply();
    frame = isAtRest ? 0 : window.requestAnimationFrame(step);
  };

  highlight.setAttribute('data-dragging', '');
  apply();

  return {
    moveTo: ({ clientX, clientY }) => {
      const { x, y } = toTabBarBox(tabBar, {
        left: clientX,
        top: clientY,
        width: 0,
        height: 0,
      });
      const pointer = isVertical ? y : x;
      const closest = tabs.reduce((a, b) => (
        Math.abs(b.start + b.size / 2 - pointer) < Math.abs(a.start + a.size / 2 - pointer) ? b : a
      ));

      target = Math.min(
        Math.max(pointer - closest.size / 2, Math.min(...starts)),
        Math.max(...starts)
      );

      if (!frame) {
        frame = window.requestAnimationFrame(step);
      }

      return closest.element;
    },
    stop: () => {
      window.cancelAnimationFrame(frame);
      highlight.removeAttribute('data-dragging');
      highlight.style.removeProperty(property);
    },
  };
};

/**
 * Tracks the pressed tab. While the pointer is dragged along the tab bar, the highlight and the
 * `data-pressed` attribute follow it. Opening a tab blocks the browser while the new page renders,
 * so it waits until the animations of the release are running. The tab stays pressed until it is
 * active and opened, or for a moment when it doesn't become active.
 * @param activeTab The element of the active tab, null when no tab is active.
 * @returns The pressed tab and the event handlers.
 */
export const usePressedTab = (activeTab: HTMLElement | null): PressedTab => {
  const [pressedTab, setPressedTab] = useState<HTMLElement | null>(null);
  const [isLifted, setIsLifted] = useState(false);
  const pressRef = useRef<Press | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const isDraggedRef = useRef(false);
  const openedAtRef = useRef(0);
  const markedTabRef = useRef<HTMLElement | null>(null);
  const timeoutRef = useRef<number>();
  const settleTimeoutRef = useRef<number>();

  const stopDragging = useCallback(() => {
    dragRef.current?.stop();
    dragRef.current = null;
  }, []);

  const markTab = useCallback((tab: HTMLElement | null) => {
    if (markedTabRef.current !== tab) {
      markedTabRef.current?.removeAttribute('data-pressed');
      tab?.setAttribute('data-pressed', '');
    }

    markedTabRef.current = tab;
  }, []);

  const clearPress = useCallback(() => {
    window.clearTimeout(timeoutRef.current);
    markTab(null);
    setPressedTab(null);
  }, [markTab]);

  const onPointerDown = useCallback<PressHandlers['onPointerDown']>((event) => {
    const isSecondFinger = !!pressRef.current && !event.isPrimary;

    if (event.button > 0 || isSecondFinger) {
      return;
    }

    const tab = (event.target as Element).closest<HTMLElement>('[role="tab"]');

    window.clearTimeout(timeoutRef.current);
    window.clearTimeout(settleTimeoutRef.current);
    stopDragging();
    isDraggedRef.current = false;
    pressRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    const tabBar = event.currentTarget;
    const highlight = tabBar.querySelector<HTMLElement>(HIGHLIGHT_SELECTOR);

    keepZoom(tabBar);
    tabBar.removeAttribute('data-settling');
    highlight?.removeAttribute('data-settling');
    highlight?.style.removeProperty('--tab-bar-scale');
    markTab(tab);
    setPressedTab(tab);
    setIsLifted(true);
  }, [markTab, stopDragging]);

  const onPointerMove = useCallback<PressHandlers['onPointerMove']>((event) => {
    const press = pressRef.current;

    if (press?.pointerId !== event.pointerId) {
      return;
    }

    const distance = Math.hypot(event.clientX - press.startX, event.clientY - press.startY);

    if (!isDraggedRef.current && distance <= PRESS.dragThreshold) {
      return;
    }

    isDraggedRef.current = true;

    if (!dragRef.current) {
      dragRef.current = createDrag(event.currentTarget);
    }

    if (dragRef.current) {
      const tab = dragRef.current.moveTo(event);

      markTab(tab);
      setPressedTab(current => current ?? tab);
    }
  }, [markTab]);

  const release = useCallback((event: PointerEvent<HTMLElement>, tab: HTMLElement | null) => {
    if (pressRef.current?.pointerId !== event.pointerId) {
      return;
    }

    pressRef.current = null;
    stopDragging();

    const tabBar = event.currentTarget;
    const highlight = tabBar.querySelector(HIGHLIGHT_SELECTOR);

    keepZoom(tabBar);
    tabBar.setAttribute('data-settling', '');
    highlight?.setAttribute('data-settling', '');
    settleTimeoutRef.current = window.setTimeout(() => {
      tabBar.removeAttribute('data-settling');
      highlight?.removeAttribute('data-settling');
    }, PRESS.settleTimeout);
    markTab(tab);
    setPressedTab(tab);
    setIsLifted(false);
  }, [markTab, stopDragging]);

  const onPointerUp = useCallback<PressHandlers['onPointerUp']>((event) => {
    if (pressRef.current?.pointerId !== event.pointerId) {
      return;
    }

    const tab = dragRef.current?.moveTo(event) ?? markedTabRef.current;

    release(event, tab);
    openedAtRef.current = tab ? Date.now() : 0;

    if (tab) {
      timeoutRef.current = window.setTimeout(() => {
        tab.click();

        if (tab === activeTab) {
          clearPress();
          return;
        }

        timeoutRef.current = window.setTimeout(clearPress, PRESS.openTimeout);
      }, PRESS.openDelay);
    }
  }, [activeTab, clearPress, release]);

  const onPointerCancel = useCallback<PressHandlers['onPointerCancel']>((event) => {
    release(event, null);
  }, [release]);

  const onClickCapture = useCallback<PressHandlers['onClickCapture']>((event) => {
    if (event.detail > 0 && Date.now() - openedAtRef.current < PRESS.clickTimeout) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, []);

  const onAnimationEnd = useCallback<PressHandlers['onAnimationEnd']>((event) => {
    (event.target as Element).removeAttribute('data-settling');
  }, []);

  useLayoutEffect(() => {
    if (!pressRef.current && markedTabRef.current === activeTab) {
      clearPress();
    }
  }, [activeTab, clearPress]);

  useEffect(() => () => {
    window.clearTimeout(timeoutRef.current);
    window.clearTimeout(settleTimeoutRef.current);
    stopDragging();
  }, [stopDragging]);

  return {
    pressedTab,
    isLifted,
    pressHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerLeave: onPointerCancel,
      onClickCapture,
      onAnimationEnd,
    },
  };
};
