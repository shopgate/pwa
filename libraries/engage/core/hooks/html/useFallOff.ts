import { useCallback } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';

const FALL_OFF: Keyframe[] = [
  {
    transform: 'none',
    opacity: 1,
    easing: 'ease-out',
  },
  {
    transform: 'translate(3px, -4px) rotate(20deg)',
    opacity: 1,
    offset: 0.25,
    easing: 'cubic-bezier(.55, 0, 1, .45)',
  },
  {
    transform: 'translate(24px, 56px) rotate(85deg)',
    opacity: 0,
  },
];
const FALL_OFF_DURATION = 700;

/**
 * Lets a copy of an element tip over and fall off to the side, e.g. a filled icon that leaves its
 * outline behind. The copy is drawn above the page, so no container clips it.
 * @returns A function that takes the element to start from and the copy that falls.
 */
export const useFallOff = () => {
  const reduceMotion = useReduceMotion();

  return useCallback((target?: Element | null, copy?: HTMLElement | SVGElement | null) => {
    if (reduceMotion || !target || !copy?.animate) {
      return;
    }

    const {
      left, top, width, height,
    } = target.getBoundingClientRect();

    Object.assign(copy.style, {
      position: 'fixed',
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
      margin: '0',
      color: getComputedStyle(target).color,
      transformOrigin: '50% 100%',
      pointerEvents: 'none',
      zIndex: '9999',
    });
    document.body.appendChild(copy);
    const animation = copy.animate(FALL_OFF, { duration: FALL_OFF_DURATION });
    animation.onfinish = () => copy.remove();
  }, [reduceMotion]);
};
