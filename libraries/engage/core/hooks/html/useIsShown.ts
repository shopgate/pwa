import { useEffect, useRef } from 'react';

/**
 * Tells the entries of a list whether they are added later or shown from the start.
 * @returns A ref that turns true after the first render.
 */
export const useIsShown = () => {
  const isShown = useRef(false);

  useEffect(() => {
    isShown.current = true;
  }, []);

  return isShown;
};
