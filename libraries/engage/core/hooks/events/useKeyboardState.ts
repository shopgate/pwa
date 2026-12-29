import { useEffect, useState } from 'react';
import { Keyboard } from '@shopgate/native-modules';
import type { KeyboardEventMap } from '@shopgate/native-modules';

/**
 * The state of the system keyboard, from the app's `keyboardWillChange` event.
 */
export interface KeyboardState {
  /**
   * True while the keyboard is open, or about to open.
   */
  open: boolean;
  /**
   * How many pixels the keyboard covers at the bottom of the page. 0 while it is closed or
   * floating (iPad).
   */
  overlap: number;
  /**
   * The duration of the keyboard animation in seconds. Use it to animate along.
   */
  duration: number;
}

/**
 * How long to wait for the next event in milliseconds, when the keyboard changed without an
 * animation. The pauses between the events of a rotation take up to about 620 ms.
 */
const SETTLE_DELAY = 700;

/**
 * The animation duration in seconds for changes that the keyboard makes without an animation.
 */
const SETTLE_DURATION = 0.25;

const closed: KeyboardState = {
  open: false,
  overlap: 0,
  duration: 0,
};

/**
 * Returns the current keyboard state and re-renders when the keyboard opens, closes or changes
 * its height. Use `overlap` as bottom space to keep content above the keyboard. The app sends the
 * event on iOS only, so the state stays closed on Android and in the browser.
 * @returns The keyboard state.
 */
export const useKeyboardState = (): KeyboardState => {
  const [state, setState] = useState(closed);

  useEffect(() => {
    let settleTimeout: ReturnType<typeof setTimeout>;

    /**
     * Stores the new keyboard state.
     * @param event The keyboardWillChange event.
     */
    const handleChange = (event: KeyboardEventMap['keyboardWillChange']) => {
      const { open, overlap, duration } = event.detail;
      clearTimeout(settleTimeout);

      const newState = {
        open,
        overlap: open ? overlap : 0,
        duration: duration || SETTLE_DURATION,
      };

      // While the device is rotated or folded, the app sends states without an animation that are
      // only valid for a moment, e.g. a closed keyboard. Only the last one counts.
      if (duration === 0) {
        settleTimeout = setTimeout(() => setState(newState), SETTLE_DELAY);
        return;
      }

      setState(newState);
    };

    Keyboard.addEventListener('keyboardWillChange', handleChange);
    return () => {
      clearTimeout(settleTimeout);
      Keyboard.removeEventListener('keyboardWillChange', handleChange);
    };
  }, []);

  return state;
};

export default useKeyboardState;
