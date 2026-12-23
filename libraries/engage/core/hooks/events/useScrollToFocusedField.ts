import { useEffect } from 'react';
import type { RefObject } from 'react';

export const useScrollToFocusedField = (
  containerRef: RefObject<HTMLElement>,
  keyboardOverlap: number
) => {
  useEffect(() => {
    if (!keyboardOverlap) {
      return undefined;
    }

    const scrollToFocusedField = () => {
      const { activeElement } = document;
      if (activeElement && containerRef.current?.contains(activeElement)) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    };

    scrollToFocusedField();
    window.addEventListener('focusin', scrollToFocusedField);
    return () => window.removeEventListener('focusin', scrollToFocusedField);
  }, [containerRef, keyboardOverlap]);
};
