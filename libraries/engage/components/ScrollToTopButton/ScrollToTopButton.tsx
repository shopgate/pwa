import { useEffect, useRef, useState } from 'react';
import SurroundPortals from '@shopgate/pwa-common/components/SurroundPortals';
import { i18n } from '@shopgate/engage/core/helpers';
import { makeStyles } from '@shopgate/engage/styles';
import ArrowIcon from '@shopgate/pwa-ui-shared/icons/ArrowIcon';
import { IconButton } from '../v2';
import { scrollViewToTop } from '../View/scrollToTop';
import { PRODUCT_LIST_SCROLL_TO_TOP } from './constants';

const BUTTON_SIZE = 36;

const useStyles = makeStyles({ name: 'ScrollToTopButton' })(theme => ({
  firstScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 1,
    height: 'min(100%, 100vh)',
    pointerEvents: 'none',
  },
  root: {
    position: 'fixed',
    left: 0,
    right: 0,
    bottom: `calc(max(var(--footer-height, 0px), ${theme.layout.safeArea.bottom}) + ${theme.spacing(2)}px)`,
    zIndex: theme.zIndex.footerBar,
    display: 'flex',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 2),
    pointerEvents: 'none',
    opacity: 0,
    visibility: 'hidden',
    transform: `translateY(${theme.spacing(2)}px)`,
    transition: theme.transitions.create(['opacity', 'visibility', 'transform', 'bottom'], {
      duration: theme.transitions.duration.shorter,
    }),
    '@media (prefers-reduced-motion: reduce)': {
      transition: 'none',
    },
    '&[data-visible]': {
      opacity: 1,
      visibility: 'visible',
      transform: 'none',
    },
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    pointerEvents: 'auto',
  },
  icon: {
    transform: 'rotate(90deg)',
  },
}));

/**
 * A floating button that scrolls the view to the top. It shows while the first screen of the view
 * is scrolled out, and sits above the tab bar and the footer bars.
 * @returns The button.
 */
const ScrollToTopButton = () => {
  const { classes, cx } = useStyles();
  const firstScreenRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const { isIntersecting, boundingClientRect } = entries[entries.length - 1];
      setVisible(!isIntersecting && boundingClientRect.height > 0);
    });
    observer.observe(firstScreenRef.current as HTMLDivElement);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={firstScreenRef} className={classes.firstScreen} aria-hidden />
      <div
        className={cx(classes.root, 'engage__scroll-to-top')}
        data-visible={visible ? true : undefined}
      >
        <SurroundPortals
          portalName={PRODUCT_LIST_SCROLL_TO_TOP}
          portalProps={{
            visible,
            scrollToTop: scrollViewToTop,
          }}
        >
          <IconButton
            variant="surface"
            size="medium"
            elevation="medium"
            className={cx(classes.button, 'engage__scroll-to-top__button')}
            aria-label={i18n.text('common.scroll_to_top')}
            onClick={scrollViewToTop}
          >
            <ArrowIcon className={classes.icon} aria-hidden />
          </IconButton>
        </SurroundPortals>
      </div>
    </>
  );
};

export default ScrollToTopButton;
