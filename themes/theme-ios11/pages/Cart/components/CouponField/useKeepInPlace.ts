import {
  useContext, useLayoutEffect, useRef,
} from 'react';
import type { RefObject } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { ViewContext } from '@shopgate/engage/components';

const GLIDE_TIMING = {
  duration: 350,
  easing: 'cubic-bezier(.2, .8, .3, 1)',
};

/**
 * Keeps an element at its place on the screen when the content above it grows or shrinks. Where the
 * page can't scroll far enough, the cart summary around it glides to its new place.
 * @param ref The element.
 * @param contentKey Changes together with the content above the element.
 * @param isEnabled Whether the page scrolls to keep the element in place.
 */
export const useKeepInPlace = (
  ref: RefObject<HTMLElement>,
  contentKey: string | number,
  isEnabled: boolean
) => {
  const { contentRef } = useContext(ViewContext);
  const reduceMotion = useReduceMotion();
  const previousKey = useRef(contentKey);
  const top = previousKey.current !== contentKey && isEnabled
    ? ref.current?.getBoundingClientRect().top
    : undefined;

  useLayoutEffect(() => {
    previousKey.current = contentKey;

    if (top !== undefined && ref.current) {
      contentRef?.current?.scrollBy(0, ref.current.getBoundingClientRect().top - top);
      const offset = top - ref.current.getBoundingClientRect().top;

      if (offset && !reduceMotion) {
        ref.current.closest('.theme__cart__summary')?.animate?.([
          { transform: `translateY(${offset}px)` },
          { transform: 'none' },
        ], GLIDE_TIMING);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentKey]);
};
