/* eslint-disable jsdoc/require-jsdoc, @typescript-eslint/no-empty-function */

export const useLongPress = () => {};
export const useScrollDirectionChange = () => {};
export const useViewScroll = () => ({
  moved: false,
  scrolled: false,
  scrollingDown: false,
});
export const useKeyboardState = () => ({
  open: false,
  overlap: 0,
  duration: 0,
});

/* eslint-enable jsdoc/require-jsdoc, @typescript-eslint/no-empty-function */
