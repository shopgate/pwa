import {
  useCallback, useEffect, useRef, useState,
} from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import KeyboardConsumer from '@shopgate/pwa-common/components/KeyboardConsumer';
import { useElementSize } from '@shopgate/engage/core/hooks';
import { getModalCount } from '@shopgate/engage/a11y/selectors';
import { makeStyles, getBarClearance } from '@shopgate/engage/styles';
import type { Theme } from '@shopgate/engage/styles';
import { setCSSCustomProp } from '@shopgate/engage/styles/helpers';
import type { FooterBarVariant } from '@shopgate/engage/settings/types/appSettings';
import { APP_FOOTER_BARS_ID } from '../Footer/constants';

export interface FooterBarProps {
  variant: FooterBarVariant;
  /** Space in px between a floating bar and a visible tab bar. */
  gap?: number;
  /** Smallest space in px between the bar or its content and the bottom of the screen. */
  minBottomSpace?: number;
  className?: string;
  children: ReactNode;
}

const TAB_BAR_HEIGHT = 'var(--tabbar-height, 0px)';

/**
 * Distances of a mounted bar from the bottom of the screen.
 */
interface BarPosition {
  /**
   * Distance to the top of the bar.
   */
  top: string;
  /**
   * Distance to the vertical center of the bar.
   */
  center: string;
}

const positions = new Map<object, BarPosition>();

/**
 * Publishes the height and the vertical center of the mounted footer bars.
 */
const syncPositions = () => {
  const values = Array.from(positions.values());
  setCSSCustomProp('--footer-bar-height', values.length ? `max(${values.map(({ top }) => top).join(', ')})` : '0px');
  setCSSCustomProp('--footer-bar-center', values.length ? `max(${values.map(({ center }) => center).join(', ')})` : '0px');
};

/**
 * Builds the distance between the bottom of the screen and the bar surface.
 * @param theme The theme.
 * @param variant The bar variant.
 * @param gap The gap above a visible tab bar.
 * @param minBottomSpace The smallest space to the bottom of the screen.
 * @returns The CSS offset between the bottom of the screen and the bar surface.
 */
const getBottomOffset = (
  theme: Theme,
  variant: FooterBarVariant,
  gap: number,
  minBottomSpace: number
) => {
  if (variant === 'floating') {
    return `max(calc(${TAB_BAR_HEIGHT} + ${gap}px), ${Math.max(theme.spacing(2), minBottomSpace)}px, ${theme.layout.safeArea.bottom})`;
  }

  return `max(${TAB_BAR_HEIGHT}, ${minBottomSpace}px, ${theme.layout.safeArea.bottom})`;
};

const useStyles = makeStyles({ name: 'FooterBar' })(theme => ({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: theme.zIndex.footerBar,
    pointerEvents: 'none',
    transition: theme.transitions.create(['padding-bottom', 'bottom'], {
      duration: theme.transitions.duration.shorter,
    }),
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
    '&[data-variant="fixed"]': {
      paddingBottom: TAB_BAR_HEIGHT,
    },
    '&[data-variant="floating"]': {
      paddingLeft: theme.spacing(2),
      paddingRight: theme.spacing(2),
      paddingBottom: 'var(--footer-bar-offset)',
    },
    '&[data-empty]': {
      visibility: 'hidden',
    },
  },
  surface: {
    pointerEvents: 'auto',
    background: theme.palette.background.surface,
    transition: theme.transitions.create('padding-bottom', {
      duration: theme.transitions.duration.shorter,
    }),
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
    '[data-variant="fixed"] > &': {
      boxShadow: `0 -4px 5px -2px rgb(from ${theme.palette.shadow} r g b / 0.1)`,
      paddingBottom: `max(0px, calc(var(--footer-bar-offset) - ${TAB_BAR_HEIGHT}))`,
      maxHeight: '50vh',
      overflowY: 'auto',
    },
    '[data-variant="floating"] > &': {
      // Margins, because iOS keeps the old width after a rotation when the safe area changes in a
      // padding.
      marginLeft: getBarClearance(theme.layout, 'bottomBar', 'left'),
      marginRight: getBarClearance(theme.layout, 'bottomBar', 'right'),
      borderRadius: theme.shape.borderRadius,
      boxShadow: theme.components.tabBar.floatingBoxShadow,
      overflow: 'hidden',
    },
  },
  content: {
    '[data-variant="fixed"] > * > &': {
      marginLeft: getBarClearance(theme.layout, 'bottomBar', 'left'),
      marginRight: getBarClearance(theme.layout, 'bottomBar', 'right'),
    },
  },
}));

/**
 * A bar at the bottom of a page. It renders into the app footer in front of the tab bar and sits
 * on top of it, either spanning the full width or floating as a pill. Its height is published to
 * the page via `--footer-bar-height`, its center via `--footer-bar-center`.
 * @returns The bar.
 */
const FooterBar = ({
  variant, gap = 8, minBottomSpace = 0, className, children,
}: FooterBarProps) => {
  const { classes, cx, theme } = useStyles();
  const contentRef = useRef<HTMLDivElement>(null);
  const keyRef = useRef({});
  const { height } = useElementSize(contentRef);
  const offset = getBottomOffset(theme, variant, gap, minBottomSpace);
  const hasOpenModal = useSelector(getModalCount) > 0;
  const [hasFocus, setHasFocus] = useState(false);
  const handleFocus = useCallback(() => setHasFocus(true), []);
  const handleBlur = useCallback(() => setHasFocus(false), []);

  useEffect(() => {
    const key = keyRef.current;

    if (height > 0) {
      positions.set(key, {
        top: `calc(${height}px + ${offset})`,
        center: `calc(${height / 2}px + ${offset})`,
      });
    } else {
      positions.delete(key);
    }

    syncPositions();

    return () => {
      positions.delete(key);
      syncPositions();
    };
  }, [height, offset]);

  const target = typeof document !== 'undefined'
    ? document.getElementById(APP_FOOTER_BARS_ID)
    : null;

  if (!target) {
    return null;
  }

  return createPortal((
    <KeyboardConsumer>
      {(keyboard: { overlap: number }) => (
        <div
          className={cx(classes.root, 'engage__footer-bar', className)}
          data-variant={variant}
          data-empty={height === 0 ? 'true' : undefined}
          aria-hidden={hasOpenModal || undefined}
          style={{
            '--footer-bar-offset': offset,
            bottom: hasFocus && keyboard.overlap > 0
              ? `max(0px, calc(${keyboard.overlap}px - ${TAB_BAR_HEIGHT}))`
              : undefined,
          } as CSSProperties}
          onFocus={handleFocus}
          onBlur={handleBlur}
        >
          <div className={cx(classes.surface, 'engage__footer-bar__surface')}>
            <div ref={contentRef} className={classes.content}>
              {children}
            </div>
          </div>
        </div>
      )}
    </KeyboardConsumer>
  ), target);
};

export default FooterBar;
