import React, {
  useMemo, useEffect, useCallback, useState, useRef, memo,
} from 'react';
import PropTypes from 'prop-types';
import { KeyboardConsumer, SurroundPortals } from '@shopgate/engage/components';
import { UIEvents } from '@shopgate/engage/core/events';
import { makeStyles, getBarClearance } from '@shopgate/engage/styles';
import { setCSSCustomProp } from '@shopgate/engage/styles/helpers';
import { isAndroidOs } from '@shopgate/engage/core/helpers';
import { useElementSize } from '@shopgate/engage/core/hooks';
import { getActionIcon } from '../../helpers/actionIcons';
import getTabActionComponentForType, { tabs } from './helpers/getTabActionComponentForType';
import {
  TAB_BAR,
  SHOW_TAB_BAR,
  HIDE_TAB_BAR,
  TAB_CART,
} from './constants';
import connect from './connector';
import {
  useSideBar, useTabBarItems, useTabBarScrollObserver, useTabBarSettings,
} from './hooks';
import { CORE_TAB_TYPES, getCoreTabType } from './coreTabData';
import ExtensionAction from './components/ExtensionAction';

const useStyles = makeStyles()(theme => ({
  hidden: {
    display: 'none !important',
  },
  keyboardWrapper: {
    display: 'contents',
  },
  tabBarContainerBase: {
    display: 'flex',
    width: '100%',
    position: 'fixed',
    bottom: 0,
    zIndex: 10,
    justifyContent: 'center',
  },
  tabBarContainerFixed: {
    background: theme.components.tabBar.background,
    minHeight: `calc(${theme.components.tabBar.minHeight} + ${theme.layout.safeArea.bottom})`,
    paddingLeft: getBarClearance(theme.layout, 'bottomBar', 'left'),
    paddingRight: getBarClearance(theme.layout, 'bottomBar', 'right'),
  },
  tabBarContainerBorder: {
    borderTop: `1px solid ${theme.components.tabBar.border}`,
  },
  tabBarContainerFloating: {
    paddingLeft: `calc(16px + ${getBarClearance(theme.layout, 'bottomBar', 'left')})`,
    paddingRight: `calc(16px + ${getBarClearance(theme.layout, 'bottomBar', 'right')})`,
  },
  // The fixed bar standing in the status column, its tabs stacked up from the region's bottom.
  // The right padding (2 × region right inset + region width − column width) centres them on the
  // region.
  tabBarContainerSide: {
    top: 0,
    right: 0,
    bottom: 0,
    left: 'auto',
    width: theme.layout.safeArea.right,
    minHeight: 0,
    padding: `${theme.layout.sideBar.insetTop} max(0px, calc(2 * ${theme.layout.sideBar.insetRight} + ${theme.layout.sideBar.width} - ${theme.layout.safeArea.right})) ${theme.layout.sideBar.insetBottom} 0`,
    // An inset shadow takes no room, so the tabs stay centred on the region.
    '&[data-border]': {
      boxShadow: `inset 1px 0 0 ${theme.components.tabBar.border}`,
    },
  },
  tabBarBase: {
    display: 'flex',
    width: '100%',
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  tabBarFixed: {
    paddingBottom: theme.layout.safeArea.bottom,
  },
  tabBarSide: {
    flexDirection: 'column-reverse',
    justifyContent: 'flex-start',
    height: '100%',
    padding: 0,
    // Tabs share one height that fits an icon and a one-line label. The content starts at the top,
    // so badges stay at their icons.
    '& .theme__tab-bar__tab-bar-action': {
      flex: '0 0 auto',
      width: '100%',
      height: 62,
      padding: '6px 0',
      gap: 2,
      '& > svg, & > .theme__tab-bar__icon': {
        flexGrow: 0,
      },
    },
    // The 24px glyph starts 10px below the tab's top here (6px padding and 4px in the 32px tall
    // svg). The badge sits a little up and right of the glyph's top right corner, closer than in
    // the bottom bar, since the tabs stack vertically.
    '& .theme__tab-bar__badge': {
      top: -2,
      left: 'calc(50% + 16px)',
    },
  },
  tabBarFloating: {
    background: theme.components.tabBar.background,
    minHeight: theme.components.tabBar.floatingMinHeight,
    padding: '4px 0',
    marginBottom: `max(16px, calc(${theme.layout.safeArea.bottom} + ${isAndroidOs ? '8px' : '0px'}))`,
    borderRadius: theme.shape.borderRadius,
    boxShadow: theme.components.tabBar.floatingBoxShadow,
  },
  transitionFadeBase: {
    transition: 'opacity 0.2s ease-in-out, visibility 0.2s ease-in-out',
  },
  transitionFadeIn: {
    opacity: 1,
    visibility: 'visible',
    pointerEvents: 'auto',
  },
  transitionFadeOut: {
    opacity: 0,
    visibility: 'hidden',
    pointerEvents: 'none',
  },
  transitionSlideBase: {
    transition: 'transform 0.2s ease-in-out',
  },
  transitionSlideIn: {
    transform: 'translateY(0)',
  },
  transitionSlideOut: {
    transform: `translateY(calc(100% + ${theme.layout.safeArea.bottom} + 16px))`,
  },
}));

/**
 * Renders a configured tab bar item.
 * @param {Object} item The configured item.
 * @param {number} index The position of the item.
 * @param {string} activeTab The active tab.
 * @param {string} path The current history path.
 * @returns {JSX.Element}
 */
const renderItem = (item, index, activeTab, path) => {
  const key = `${index}-${item.action}`;
  const type = getCoreTabType(item.action);

  if (!type) {
    return <ExtensionAction key={key} settings={item} />;
  }

  const Action = getTabActionComponentForType(type);

  return (
    <Action
      key={key}
      type={type}
      isHighlighted={activeTab === type}
      path={path}
      configuredIcon={getActionIcon(item.icon)}
      {...(item.action === 'categoryDrawer' && { opensCategoryDrawer: true })}
    />
  );
};

/**
 * Renders the before and after portals of a core tab that no item renders, e.g. after the merchant
 * removed the tab, so that extensions using them still show.
 * @param {string} type The tab type.
 * @param {string} activeTab The active tab.
 * @param {string} path The current history path.
 * @returns {JSX.Element}
 */
const renderOrphanPortals = (type, activeTab, path) => {
  const Action = getTabActionComponentForType(type);

  return (
    <Action
      key={`orphan-${type}`}
      type={type}
      isHighlighted={activeTab === type}
      path={path}
      portalsOnly
    />
  );
};

/**
 * The TabBar component
 * @param {Object} props The component props.
 * @param {boolean} props.isEnabled If the tab bar is enabled.
 * @param {boolean} props.isVisible If the tab bar is visible.
 * @param {string} props.activeTab The active tab.
 * @param {string} props.path The current path.
 * @param {number} props.modalCount The current modal count.
 * @returns {JSX.Element}
 */
const TabBar = ({
  isEnabled,
  isVisible: isVisibleProp,
  activeTab,
  path,
  modalCount,
}) => {
  const { classes, cx } = useStyles();
  const items = useTabBarItems();
  const {
    transition = 'fade',
    variant: configuredVariant = 'fixed',
    hideOnScroll: hideOnScrollSetting = false,
    fixed: { borderEnabled = true } = {},
  } = useTabBarSettings();
  const isSideBar = useSideBar() === 'right';
  const variant = isSideBar ? 'fixed' : configuredVariant;
  const hasSideBorder = isSideBar && (configuredVariant === 'floating' || borderEnabled);
  const hideOnScroll = hideOnScrollSetting && activeTab !== TAB_CART && !isSideBar;

  useTabBarScrollObserver(isVisibleProp && activeTab !== TAB_CART && !isSideBar);

  const [ariaHidden, setAriaHidden] = useState(modalCount > 0);
  const [isScrolledOut, setIsScrolledOut] = useState(false);
  const [isVisible, setIsVisible] = useState(isVisibleProp);
  const [transitionVisibility, setTransitionVisibility] = useState(true);

  const tabBarRef = useRef(null);

  const { height: tabBarHeight } = useElementSize(tabBarRef);

  // Effect to maintain the aria-hidden attribute based on modal count
  useEffect(() => {
    setAriaHidden(modalCount > 0);
  }, [modalCount]);

  // Effect to update the visibility state of the tab bar
  useEffect(() => {
    setIsVisible(isVisibleProp);
  }, [isVisibleProp]);

  useEffect(() => {
    setTransitionVisibility(isVisible);
  }, [isVisible]);

  useEffect(() => {
    setIsScrolledOut(false);
  }, [hideOnScroll, path]);

  // Effect to update the CSS custom property for tab bar height
  useEffect(() => {
    const update = !isVisible || isScrolledOut || isSideBar ? 0 : tabBarHeight;
    // Set a global css variable that indicates the current height of the TabBar
    setCSSCustomProp('--tabbar-height', `${update}px`);
  }, [isScrolledOut, isSideBar, isVisible, tabBarHeight]);

  /**
   * Callback for the tab bar events invoked when the tab bar is shown.
   */
  const handleShow = useCallback(({ scroll, force } = {}) => {
    if (!isEnabled && force !== true) {
      return;
    }

    if (scroll === true) {
      setIsScrolledOut(false);
      return;
    }

    setIsVisible(true);
  }, [isEnabled]);

  /**
   * Callback for the tab bar events invoked when the tab bar is hidden.
   */
  const handleHide = useCallback(({ scroll } = {}) => {
    if (scroll === true) {
      setIsScrolledOut(true);
      return;
    }

    setIsVisible(false);
  }, []);

  // Effect to register the event listeners for showing and hiding the tab bar
  useEffect(() => {
    UIEvents.addListener(SHOW_TAB_BAR, handleShow);
    UIEvents.addListener(HIDE_TAB_BAR, handleHide);

    return () => {
      UIEvents.removeListener(SHOW_TAB_BAR, handleShow);
      UIEvents.removeListener(HIDE_TAB_BAR, handleHide);
    };
  }, [handleHide, handleShow]);

  const orphanTabTypes = useMemo(() => {
    const renderedTypes = items.map(({ action }) => getCoreTabType(action));
    return CORE_TAB_TYPES.filter(type => !renderedTypes.includes(type));
  }, [items]);

  // Create props for the portals
  const portalProps = useMemo(() => ({
    tabs: { ...tabs },
    isVisible,
    activeTab,
    path,
    items,
  }), [activeTab, isVisible, path, items]);

  // Callback invoked when the animated tab bar transition ends
  const handleTransitionEnd = useCallback(() => {
    setTransitionVisibility(!isScrolledOut);
  }, [isScrolledOut]);

  const tabBarClasses = useMemo(() => {
    const transitionsMap = {
      fade: {
        base: classes.transitionFadeBase,
        in: classes.transitionFadeIn,
        out: classes.transitionFadeOut,
      },
      slide: {
        base: classes.transitionSlideBase,
        in: classes.transitionSlideIn,
        out: classes.transitionSlideOut,
      },
    };
    const transitionClasses = transitionsMap[transition] || transitionsMap.fade;

    const container = cx(
      'theme__tab-bar__container',
      classes.tabBarContainerBase,
      transitionClasses.base,
      `transition-${!hideOnScroll ? 'none' : transition}`,
      isScrolledOut ? transitionClasses.out : transitionClasses.in,
      isScrolledOut ? 'transition-hidden' : 'transition-visible',
      transitionVisibility ? 'visible' : 'hidden',
      {
        // 'variant-docked' is kept for backwards compatibility with custom
        // styling; 'variant-fixed' is the new vocabulary. Both are emitted.
        'variant-docked': variant !== 'floating',
        'variant-fixed': variant !== 'floating',
        'variant-floating': variant === 'floating',
        [classes.tabBarContainerFixed]: variant !== 'floating',
        [classes.tabBarContainerBorder]: variant !== 'floating' && borderEnabled && !isSideBar,
        [classes.tabBarContainerFloating]: variant === 'floating',
        [classes.tabBarContainerSide]: isSideBar,
        [classes.hidden]: !isVisible,
      }
    );

    const component = cx(
      'theme__tab-bar',
      // Backwards compatibility to prevent broken custom styling that addressed class of the Grid
      // component
      'common__grid',
      classes.tabBarBase,
      {
        [classes.tabBarFixed]: variant !== 'floating',
        [classes.tabBarFloating]: variant === 'floating',
        [classes.tabBarSide]: isSideBar,
      }
    );

    return {
      container,
      component,
    };
  }, [
    classes.hidden,
    classes.tabBarBase,
    classes.tabBarContainerBase,
    classes.tabBarContainerFixed,
    classes.tabBarContainerBorder,
    classes.tabBarContainerFloating,
    classes.tabBarContainerSide,
    classes.tabBarFixed,
    classes.tabBarFloating,
    classes.tabBarSide,
    classes.transitionFadeBase,
    classes.transitionFadeIn,
    classes.transitionFadeOut,
    classes.transitionSlideBase,
    classes.transitionSlideIn,
    classes.transitionSlideOut,
    hideOnScroll,
    isScrolledOut,
    isVisible,
    transition,
    transitionVisibility,
    variant,
    borderEnabled,
    isSideBar,
    cx,
  ]);

  return (
    <KeyboardConsumer>
      {({ open }) => (
        <div
          className={cx(classes.keyboardWrapper, 'theme__tab-bar__wrapper', {
            // Android shrinks the web view for the keyboard, so the tab bar would sit above it and
            // cover the content. On iOS the keyboard covers the tab bar, so it stays in place.
            [classes.hidden]: open && isAndroidOs,
          })}
          data-has-safe-area-inset="true"
        >
          <SurroundPortals portalName={TAB_BAR} portalProps={portalProps}>
            <div
              className={tabBarClasses.container}
              aria-hidden={ariaHidden}
              data-border={hasSideBorder ? '' : undefined}
              onTransitionEnd={handleTransitionEnd}
              ref={tabBarRef}
            >
              <div
                className={tabBarClasses.component}
                data-test-id="tabBar"
                role="tablist"
                aria-hidden={ariaHidden}
              >
                {items.map((item, index) => renderItem(item, index, activeTab, path))}
                {orphanTabTypes.map(type => renderOrphanPortals(type, activeTab, path))}
              </div>
            </div>
          </SurroundPortals>
        </div>
      )}
    </KeyboardConsumer>
  );
};

TabBar.propTypes = {
  modalCount: PropTypes.number.isRequired,
  path: PropTypes.string.isRequired,
  activeTab: PropTypes.string,
  isEnabled: PropTypes.bool,
  isVisible: PropTypes.bool,
};

TabBar.defaultProps = {
  activeTab: null,
  isVisible: true,
  isEnabled: true,
};

const ConnectedTabBar = connect(memo(TabBar));

/**
 * Shows the TabBar
 * @param {boolean} [force=false] When set to TRUE the TabBar wil be shown even if not enabled
 */
ConnectedTabBar.show = (force = false) => {
  UIEvents.emit(SHOW_TAB_BAR, { force });
};

/**
 * Hides the TabBar
 */
ConnectedTabBar.hide = () => {
  UIEvents.emit(HIDE_TAB_BAR);
};

export default ConnectedTabBar;
