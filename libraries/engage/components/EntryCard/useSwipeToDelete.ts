import {
  useCallback, useContext, useEffect, useRef, useState,
} from 'react';
import type {
  DragEvent, MouseEvent, PointerEvent, RefObject,
} from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { EntryListContext } from './EntryList';

const SLIDE_DURATION = 240;
const COLLAPSE_DURATION = 220;
const OPEN_OFFSET = 76;
const START_DISTANCE = 6;
const MAX_VERTICAL_DISTANCE = 10;
const MAX_DELETE_DISTANCE = 260;
const CLICK_AFTER_SWIPE = 80;
const SLIDE_TRANSITION = `transform ${SLIDE_DURATION}ms cubic-bezier(.3, .7, .3, 1)`;
const COLLAPSE_TRANSITION = `height ${COLLAPSE_DURATION}ms ease, margin-bottom ${COLLAPSE_DURATION}ms ease`;

/** State of a card: at rest, moved by a finger, showing the delete button, or on its way out. */
export type SwipeState = 'idle' | 'swiping' | 'open' | 'leaving';

export interface UseSwipeToDeleteParams {
  /** The element that keeps the place of the card in the list. */
  slotRef: RefObject<HTMLElement>;
  /** The element that moves. */
  cardRef: RefObject<HTMLElement>;
  /** Called once the card has left. Without it the card can't be swiped. */
  onDelete?: () => void;
}

interface Drag {
  pointerId: number;
  x: number;
  y: number;
  from: number;
  offset: number;
  active: boolean;
}

/**
 * Lets a card be swiped to the left. A short swipe shows the delete button behind the card, a long
 * one deletes it.
 * @param params The hook parameters.
 * @returns The state, a function that plays the same movement and deletes, and the event handlers.
 */
export const useSwipeToDelete = (params: UseSwipeToDeleteParams) => {
  const { slotRef, cardRef, onDelete } = params;
  const reduceMotion = useReduceMotion();
  const { columns } = useContext(EntryListContext);
  const [state, setState] = useState<SwipeState>('idle');
  const drag = useRef<Drag | null>(null);
  const swipedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const leaving = useRef(false);
  const deleted = useRef(false);
  const latestOnDelete = useRef(onDelete);
  latestOnDelete.current = onDelete;

  const finish = useCallback(() => {
    if (!deleted.current) {
      deleted.current = true;
      latestOnDelete.current?.();
    }
  }, []);

  useEffect(() => () => {
    clearTimeout(timer.current);

    if (leaving.current) {
      finish();
    }
  }, [finish]);

  const move = useCallback((transform: string, animated = true) => {
    const card = cardRef.current;

    if (card) {
      card.style.transition = animated && !reduceMotion ? SLIDE_TRANSITION : 'none';
      card.style.transform = transform;
    }
  }, [cardRef, reduceMotion]);

  const close = useCallback(() => {
    move('');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), reduceMotion ? 0 : SLIDE_DURATION);
  }, [move, reduceMotion]);

  const collapse = useCallback(() => {
    const slot = slotRef.current;

    if (!slot || columns > 1) {
      finish();
      return;
    }

    slot.style.height = `${slot.offsetHeight}px`;
    slot.style.overflow = 'hidden';
    slot.getBoundingClientRect();
    slot.style.transition = COLLAPSE_TRANSITION;
    slot.style.height = '0px';
    slot.style.marginBottom = '0px';
    timer.current = setTimeout(finish, COLLAPSE_DURATION);
  }, [columns, finish, slotRef]);

  const remove = useCallback(() => {
    if (leaving.current) {
      return;
    }

    leaving.current = true;
    clearTimeout(timer.current);

    if (slotRef.current?.contains(document.activeElement)) {
      (document.activeElement as HTMLElement).blur();
    }

    if (reduceMotion) {
      finish();
      return;
    }

    setState('leaving');
    move('translateX(-105%)');
    timer.current = setTimeout(collapse, SLIDE_DURATION);
  }, [collapse, finish, move, reduceMotion, slotRef]);

  useEffect(() => {
    if (state !== 'open') {
      return undefined;
    }

    /**
     * Closes the card when something else is tapped.
     * @param event The pointer event.
     */
    const handlePointerDown = (event: Event) => {
      if (!slotRef.current?.contains(event.target as Node)) {
        close();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [close, slotRef, state]);

  /**
   * Remembers where a touch starts.
   * @param event The pointer event.
   */
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    const target = event.target as Element;

    if (!onDelete || leaving.current || !event.isPrimary || event.button > 0
      || target.closest('[data-no-swipe]')) {
      return;
    }

    const from = state === 'open' ? -OPEN_OFFSET : 0;
    drag.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from,
      offset: from,
      active: false,
    };
  };

  /**
   * Moves the card with the finger.
   * @param event The pointer event.
   */
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const { current } = drag;

    if (!current || event.pointerId !== current.pointerId) {
      return;
    }

    const distance = event.clientX - current.x;

    if (!current.active) {
      if (Math.abs(event.clientY - current.y) > MAX_VERTICAL_DISTANCE) {
        drag.current = null;
        return;
      }

      if (Math.abs(distance) < START_DISTANCE) {
        return;
      }

      current.active = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      clearTimeout(timer.current);
      setState('swiping');
    }

    current.offset = Math.min(0, current.from + distance);
    move(`translateX(${current.offset}px)`, false);
  };

  /**
   * Deletes, opens or closes the card, depending on how far it was moved.
   */
  const handlePointerEnd = () => {
    const { current } = drag;
    drag.current = null;

    if (!current || (!current.active && !current.from)) {
      return;
    }

    swipedAt.current = Date.now();

    if (!current.active) {
      close();
      return;
    }

    const width = cardRef.current?.offsetWidth ?? 0;

    if (-current.offset > Math.min(MAX_DELETE_DISTANCE, width / 2)) {
      remove();
    } else if (-current.offset > OPEN_OFFSET / 2) {
      move(`translateX(-${OPEN_OFFSET}px)`);
      setState('open');
    } else {
      close();
    }
  };

  /**
   * Ignores the click that follows a swipe.
   * @param event The click event.
   */
  const handleClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (Date.now() - swipedAt.current < CLICK_AFTER_SWIPE) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  /**
   * Keeps the browser from dragging the image or link of the card.
   * @param event The drag event.
   */
  const handleDragStart = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
  };

  return {
    state,
    remove,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onClickCapture: handleClickCapture,
      onDragStart: handleDragStart,
    },
  };
};
