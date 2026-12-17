import { useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { makeStyles, keyframes } from '@shopgate/engage/styles';
import { NO_RELATIVE_COLOR } from '../../constants';
import type { TabBarStyle } from '../../hooks';
import { ANDROID, HIGHLIGHT, WOBBLE } from '../../motion';
import { toTabBarBox } from './measure';
import type { Box } from './measure';
import { createAndroidTabShape } from './shape';

/**
 * Creates the wobble after a release. The highlight starts with its shape from dragging, stretches
 * along the tab bar, gets squashed when it arrives and swings back to its normal shape.
 * @param toScale Creates the scale from the factors along and across the tab bar.
 * @returns The keyframes.
 */
const createWobble = (toScale: (along: number, across: number) => string) => keyframes({
  from: { scale: 'var(--tab-bar-scale, 1 1)' },
  ...Object.fromEntries(Object.entries(WOBBLE.steps).map(([step, [along, across]]) => (
    [step, { scale: toScale(along, across) }]
  ))),
  to: { scale: '1 1' },
});

const wobble = createWobble((along, across) => `${along} ${across}`);
const wobbleVertical = createWobble((along, across) => `${across} ${along}`);

const useStyles = makeStyles()(theme => ({
  root: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: -1,
    pointerEvents: 'none',
    transitionProperty: 'transform',
    '@media (prefers-reduced-motion: reduce)': {
      transitionProperty: 'none',
    },
  },
  androidShape: createAndroidTabShape(theme),
  // eslint-disable-next-line tss-unused-classes/unused-classes
  ios: {
    transitionDuration: HIGHLIGHT.moveDuration,
    transitionTimingFunction: 'cubic-bezier(0.3, var(--tab-bar-bounce, 1), 0.5, 1)',
    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: -10,
      bottom: 0,
      left: -10,
      borderRadius: 27,
      transition: [
        `transform ${HIGHLIGHT.settleDuration} ${HIGHLIGHT.settleEasing}`,
        `opacity ${HIGHLIGHT.fadeDuration} ${HIGHLIGHT.fadeDelay}`,
      ].join(', '),
      willChange: 'transform, opacity',
    },
    '&::before': {
      background: theme.components.tabBar.iosHighlight,
    },
    '&::after': {
      background: theme.components.tabBar.iosBackground,
      boxShadow: [
        'inset 0 0 0 1px rgba(255, 255, 255, 0.4)',
        'inset 0 2px 3px rgba(255, 255, 255, 0.7)',
        'inset 0 -2px 3px rgba(255, 255, 255, 0.4)',
        '0 0 0 1px rgba(0, 0, 0, 0.1)',
        '0 4px 14px rgba(0, 0, 0, 0.18)',
        'inset 0 0 0 40px rgba(255, 255, 255, 0.16)',
      ].join(', '),
      opacity: 0,
      '@supports (background: color-mix(in srgb, red 50%, transparent))': {
        background: `color-mix(in srgb, ${theme.components.tabBar.iosBackground} ${theme.components.tabBar.iosBackgroundOpacity}, transparent)`,
      },
    },
    willChange: 'transform',
    '&[data-dragging]': {
      transition: 'none',
    },
    '[aria-orientation="vertical"] > &::before, [aria-orientation="vertical"] > &::after': {
      top: -2,
      right: 2,
      bottom: -2,
      left: 2,
    },
    '@media (prefers-reduced-motion: no-preference)': {
      '&[data-dragging]::before, &[data-dragging]::after': {
        scale: 'var(--tab-bar-scale, 1 1)',
      },
      '&[data-settling]::before, &[data-settling]::after': {
        animation: `${wobble} ${WOBBLE.duration} ${WOBBLE.easing}`,
      },
      '[aria-orientation="vertical"] > &[data-settling]::before, [aria-orientation="vertical"] > &[data-settling]::after': {
        animationName: wobbleVertical,
      },
    },
  },
  lifted: {
    '@media (prefers-reduced-motion: no-preference)': {
      '&::before, &::after': {
        transform: `scale(${HIGHLIGHT.liftedScale.join(', ')})`,
        transitionDelay: '0s',
      },
      '[aria-orientation="vertical"] > &::before, [aria-orientation="vertical"] > &::after': {
        transform: `scale(${[...HIGHLIGHT.liftedScale].reverse().join(', ')})`,
      },
      '&::before': {
        opacity: 0,
      },
      '&::after': {
        opacity: 1,
      },
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  android: {
    transitionDuration: ANDROID.moveDuration,
    transitionTimingFunction: ANDROID.moveEasing,
    '&::before': {
      background: theme.components.tabBar.androidHighlight,
    },
    [NO_RELATIVE_COLOR]: {
      '&::before': {
        background: theme.palette.grey.medium,
      },
    },
  },
}));

/**
 * The props of the highlight.
 */
interface Props {
  /**
   * The resolved look of the tab bar.
   */
  tabBarStyle: Exclude<TabBarStyle, 'individual'>;
  /**
   * The tab bar element the highlight is positioned in.
   */
  tabBarRef: RefObject<HTMLElement>;
  /**
   * The element of the active tab, null when no tab is active.
   */
  activeTab: HTMLElement | null;
  /**
   * The element of the pressed tab, null when no tab is pressed.
   */
  pressedTab: HTMLElement | null;
  /**
   * Whether the highlight is lifted.
   */
  isLifted: boolean;
}

/**
 * Calculates how far the curve of the movement has to overshoot, so that the highlight bounces by
 * the same number of px over every distance.
 * @param distance The distance to the tab, in px.
 * @returns The first y value of the bezier curve.
 */
const getBounceCurve = (distance: number) => (
  1 + 1.8 * Math.sqrt(HIGHLIGHT.bounce / Math.max(distance, HIGHLIGHT.bounce))
);

/**
 * The shape behind the pressed or else the active tab. It slides to another tab and appears in place
 * after it was gone. While the pointer is dragged along the tab bar, it follows the pointer.
 * @param props The component props.
 * @param props.tabBarStyle The resolved look of the tab bar.
 * @param props.tabBarRef The tab bar element.
 * @param props.activeTab The element of the active tab.
 * @param props.pressedTab The element of the pressed tab.
 * @param props.isLifted Whether the highlight is lifted.
 * @returns The highlight, or nothing without a visible active tab.
 */
const TabBarHighlight = ({
  tabBarStyle, tabBarRef, activeTab, pressedTab, isLifted,
}: Props) => {
  const { classes, cx } = useStyles();
  const [position, setPosition] = useState<Box | null>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const tabElement = pressedTab ?? activeTab;

  useLayoutEffect(() => {
    const tabBar = tabBarRef.current;

    if (!tabBar || !tabElement) {
      setPosition(null);
      return undefined;
    }

    /**
     * Takes over the box of the tab. It has no width while the tab bar is not displayed.
     */
    const update = () => {
      const tab = toTabBarBox(tabBar, tabElement.getBoundingClientRect());

      setPosition(tab.width === 0 ? null : tab);
    };

    const highlight = highlightRef.current;

    if (highlight) {
      const from = toTabBarBox(tabBar, highlight.getBoundingClientRect());
      const to = toTabBarBox(tabBar, tabElement.getBoundingClientRect());
      const distance = Math.hypot(to.x - from.x, to.y - from.y);

      highlight.style.setProperty('--tab-bar-bounce', `${getBounceCurve(distance)}`);
    }

    const observer = new ResizeObserver(update);

    update();
    observer.observe(tabBar);
    observer.observe(tabElement);

    return () => observer.disconnect();
  }, [tabElement, tabBarRef]);

  if (!position) {
    return null;
  }

  const {
    x, y, width, height,
  } = position;

  return (
    <div
      ref={highlightRef}
      className={cx(
        classes.root,
        tabBarStyle === 'android' && classes.androidShape,
        classes[tabBarStyle],
        isLifted && classes.lifted,
        'theme__tab-bar__highlight'
      )}
      style={{
        width,
        height,
        transform: pressedTab
          ? `translate(var(--tab-bar-drag-x, ${x}px), var(--tab-bar-drag-y, ${y}px))`
          : `translate(${x}px, ${y}px)`,
      }}
      aria-hidden
    />
  );
};

export default TabBarHighlight;
