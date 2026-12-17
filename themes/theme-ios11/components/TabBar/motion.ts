/**
 * Touching and releasing the iOS tab bar.
 */
export const PRESS = {
  /**
   * Distance in px the finger has to move before the highlight follows it.
   */
  dragThreshold: 8,
  /**
   * Time in ms between the release and opening the page. Opening a page blocks the browser, so the
   * animations of the release have to be running by then.
   */
  openDelay: 200,
  /**
   * Time in ms after which the highlight returns when the released tab doesn't become active.
   */
  openTimeout: 2000,
  /**
   * Time in ms after a release in which the click of the browser is dropped.
   */
  clickTimeout: 1000,
  /**
   * Time in ms after which the animations of a release are dropped when they couldn't end, since the
   * tab bar was hidden.
   */
  settleTimeout: 2000,
};

/**
 * The zoom of the whole iOS tab bar while it is touched.
 */
export const ZOOM = {
  /**
   * Size of the touched tab bar, 1 is its normal size.
   */
  scale: 1.04,
  /**
   * Duration of the growth on touch.
   */
  inDuration: '300ms',
  /**
   * Curve of the growth on touch.
   */
  inEasing: 'cubic-bezier(0.4, 0, 0.2, 1)',
  /**
   * Duration of the whole animation after the release.
   */
  outDuration: '600ms',
  /**
   * Share of the animation after the release in which the tab bar still grows to its full size, so
   * that a short tap shows the zoom as well.
   */
  outPeak: '25%',
  /**
   * Curve of the growth after the release.
   */
  outGrowEasing: 'ease-out',
  /**
   * Curve of the way back to the normal size.
   */
  outShrinkEasing: 'cubic-bezier(0.45, 0, 0.2, 1)',
};

/**
 * The iOS highlight when it moves to a tab and when it is touched.
 */
export const HIGHLIGHT = {
  /**
   * Duration of the movement to another tab.
   */
  moveDuration: '500ms',
  /**
   * Distance in px the highlight roughly moves past the tab before it springs back.
   */
  bounce: 10,
  /**
   * Size of the touched highlight along and across the tab bar, 1 is its normal size.
   */
  liftedScale: [1.12, 1.24],
  /**
   * Duration of growing to the touched size and back.
   */
  settleDuration: '380ms',
  /**
   * Curve of growing to the touched size and back. A second value above 1 overshoots.
   */
  settleEasing: 'cubic-bezier(0.3, 1.6, 0.5, 1)',
  /**
   * Duration of the change between the glass lens and the grey highlight.
   */
  fadeDuration: '200ms',
  /**
   * Time the glass lens stays after the release, so that the bounce is over when it turns grey.
   */
  fadeDelay: '250ms',
};

/**
 * The iOS highlight while the finger moves along the tab bar.
 */
export const DRAG = {
  /**
   * Share of the distance to the finger the highlight covers per frame. 1 sticks to the finger.
   */
  catchUp: 0.5,
  /**
   * How much the highlight stretches per px it lags behind the finger.
   */
  stretchPerPx: 0.01,
  /**
   * The strongest stretch, 0.14 is 14 % longer and 14 % flatter. Swinging adds a little.
   */
  maxStretch: 0.14,
  /**
   * How hard the highlight is pulled to its target shape. Higher values swing faster.
   */
  tension: 0.15,
  /**
   * How long the highlight swings, from 0 without swinging to 1 without an end.
   */
  damping: 0.78,
};

/**
 * The wobble of the iOS highlight after the release.
 */
export const WOBBLE = {
  /**
   * Duration of the wobble.
   */
  duration: '650ms',
  /**
   * Curve between two steps.
   */
  easing: 'ease-in-out',
  /**
   * The shapes over time, as size along and across the tab bar. 1 is the normal size.
   */
  steps: {
    '20%': [1.12, 0.9],
    '45%': [0.91, 1.1],
    '68%': [1.05, 0.95],
    '85%': [0.98, 1.02],
  },
};

/**
 * The highlight and the touch feedback of the Android tab bar.
 */
export const ANDROID = {
  /**
   * Duration of the movement to another tab.
   */
  moveDuration: '380ms',
  /**
   * Curve of the movement to another tab.
   */
  moveEasing: 'cubic-bezier(0.2, 0, 0, 1)',
  /**
   * Strength of the shape behind a touched tab.
   */
  pressedOpacity: 0.12,
  /**
   * Duration in which the shape behind a touched tab fades out.
   */
  pressedFadeDuration: '300ms',
};

/**
 * The pop of a badge when its number changes, the same for every tab bar.
 */
export const BADGE = {
  /**
   * Duration of the pop in ms.
   */
  duration: 350,
  /**
   * Largest size during the pop, 1 is the normal size.
   */
  scale: 1.25,
  /**
   * Share of the duration after which the largest size is reached.
   */
  peak: 0.4,
  /**
   * Curve of the growth and of the way back.
   */
  easing: 'ease-out',
};
