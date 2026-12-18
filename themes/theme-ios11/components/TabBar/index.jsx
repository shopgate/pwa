import React, {
  useMemo, useEffect, useCallback, useState, useRef, memo,
} from 'react';
import PropTypes from 'prop-types';
import { SurroundPortals } from '@shopgate/engage/components';
import { UIEvents } from '@shopgate/engage/core/events';
import { PREVIEW_STYLING_APPLIED_EVENT } from '@shopgate/engage/admin-preview/constants';
import {
  makeStyles, keyframes, getBarClearance, getCSSCustomProp, useColorScheme,
} from '@shopgate/engage/styles';
import { setCSSCustomProp } from '@shopgate/engage/styles/helpers';
import { useElementSize } from '@shopgate/engage/core/hooks';
import { getActionIcon } from '../../helpers/actionIcons';
import getTabActionComponentForType, { tabs } from './helpers/getTabActionComponentForType';
import {
  TAB_BAR,
  SHOW_TAB_BAR,
  HIDE_TAB_BAR,
  NO_RELATIVE_COLOR,
  TAB_BAR_COLUMN_GLASS,
  TAB_BAR_WIDE_MIN_WIDTH,
  TAB_CART,
} from './constants';
import connect from './connector';
import {
  useIsAndroidStyle,
  useIsShrunkByKeyboard,
  useSideBar,
  useTabBarItems,
  useTabBarScrollObserver,
  useTabBarSettings,
} from './hooks';
import { CORE_TAB_TYPES, getCoreTabType } from './coreTabData';
import ExtensionAction from './components/ExtensionAction';
import { ZOOM } from './motion';
import TabBarHighlight from './components/TabBarHighlight';
import { TabBarHighlightContext, useActiveTab } from './components/TabBarHighlight/context';
import { usePressedTab } from './components/TabBarHighlight/usePressedTab';

const zoomIn = keyframes({
  from: { scale: 'var(--tab-bar-zoom, 1)' },
  to: { scale: `${ZOOM.scale}` },
});

const zoomOut = keyframes({
  from: {
    scale: 'var(--tab-bar-zoom, 1)',
    animationTimingFunction: ZOOM.outGrowEasing,
  },
  [ZOOM.outPeak]: {
    scale: `${ZOOM.scale}`,
    animationTimingFunction: ZOOM.outShrinkEasing,
  },
  to: { scale: '1' },
});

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
  // The bar standing in the status column, its tabs stacked up from the region's bottom.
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
    marginBottom: `max(16px, ${theme.layout.safeArea.bottom})`,
    borderRadius: theme.shape.borderRadius,
    boxShadow: theme.components.tabBar.floatingBoxShadow,
  },
  tabBarFloatingAndroid: {
    marginBottom: `max(16px, calc(${theme.layout.safeArea.bottom} + 8px))`,
  },
  tabBarContainerIos: {
    paddingLeft: `max(21px, ${getBarClearance(theme.layout, 'bottomBar', 'left')})`,
    paddingRight: `max(21px, ${getBarClearance(theme.layout, 'bottomBar', 'right')})`,
    pointerEvents: 'none',
  },
  tabBarContainerIosSide: {
    alignItems: 'flex-end',
    background: theme.palette.background.default,
    pointerEvents: 'auto',
    '&[data-border]': {
      boxShadow: `inset 1px 0 0 ${theme.components.separatorLine.borderColor}`,
    },
  },
  tabBarContainerAndroid: {
    paddingLeft: getBarClearance(theme.layout, 'bottomBar', 'left'),
    paddingRight: getBarClearance(theme.layout, 'bottomBar', 'right'),
    background: theme.components.tabBar.androidBackground,
    [NO_RELATIVE_COLOR]: {
      background: theme.palette.background.emphasized,
    },
  },
  tabBarIos: {
    position: 'relative',
    height: 62,
    marginBottom: 21,
    padding: '4px 14px',
    borderRadius: 31,
    pointerEvents: 'auto',
    touchAction: 'none',
    [theme.breakpoints.up(TAB_BAR_WIDE_MIN_WIDTH)]: {
      maxWidth: 460,
    },
  },
  tabBarIosGlass: {
    background: theme.components.tabBar.iosBackground,
    boxShadow: [
      `inset 0 0 0 1px ${theme.components.tabBar.iosBorder}`,
      `inset 0 1px 1px ${theme.components.tabBar.iosEdgeLight}`,
      `inset 0 -1px 1px ${theme.components.tabBar.iosEdgeLight}`,
      `inset 0 0 10px ${theme.components.tabBar.iosBorder}`,
      '0 0 0 1px rgba(0, 0, 0, 0.14)',
    ].join(', '),
    '@supports (background: color-mix(in srgb, red 50%, transparent))': {
      background: `color-mix(in srgb, ${theme.components.tabBar.iosBackground} ${theme.components.tabBar.iosBackgroundOpacity}, transparent)`,
      backdropFilter: theme.components.tabBar.iosBackdropFilter,
      WebkitBackdropFilter: theme.components.tabBar.iosBackdropFilter,
    },
    '@media (prefers-reduced-transparency: reduce)': {
      background: theme.components.tabBar.iosBackground,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
    'html[data-reduce-transparency] &': {
      background: theme.components.tabBar.iosBackground,
      backdropFilter: 'none',
      WebkitBackdropFilter: 'none',
    },
  },
  tabBarIosSide: {
    flexDirection: 'column-reverse',
    flexShrink: 0,
    width: 48,
    height: 'auto',
    marginBottom: 0,
    padding: '6px 2px',
  },
  tabBarIosZoom: {
    '@media (prefers-reduced-motion: no-preference)': {
      '&[data-settling]': {
        animation: `${zoomOut} ${ZOOM.outDuration}`,
      },
    },
  },
  tabBarIosZoomed: {
    '@media (prefers-reduced-motion: no-preference)': {
      animation: `${zoomIn} ${ZOOM.inDuration} ${ZOOM.inEasing} forwards`,
    },
  },
  tabBarAndroid: {
    position: 'relative',
    height: `calc(64px + ${theme.layout.safeArea.bottom})`,
    paddingBottom: theme.layout.safeArea.bottom,
    [theme.breakpoints.up(TAB_BAR_WIDE_MIN_WIDTH)]: {
      width: 'auto',
      maxWidth: '100%',
    },
  },
  transitionSystem: {
    '@media (prefers-reduced-motion: reduce)': {
      transitionDuration: '0.01ms',
    },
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
 * @param {Function} props.updateStatusColumn Reports the color behind the status icons of the Duo.
 * @returns {JSX.Element}
 */
const TabBar = ({
  isEnabled,
  isVisible: isVisibleProp,
  activeTab,
  path,
  modalCount,
  updateStatusColumn,
}) => {
  const { classes, cx } = useStyles();
  const items = useTabBarItems();
  const {
    style = 'individual',
    transition = 'fade',
    variant: configuredVariant = 'fixed',
    hideOnScroll: hideOnScrollSetting = false,
    fixed: { borderEnabled = true } = {},
  } = useTabBarSettings();
  const isAndroidStyle = useIsAndroidStyle();
  const isShrunkByKeyboard = useIsShrunkByKeyboard();
  const isIndividual = style === 'individual';
  const isSideBar = useSideBar() === 'right' && style !== 'android';
  const variant = isSideBar && isIndividual ? 'fixed' : configuredVariant;
  const hasSideBorder = isSideBar && (configuredVariant === 'floating' || borderEnabled);
  const hideOnScroll = hideOnScrollSetting && activeTab !== TAB_CART && !isSideBar;

  useTabBarScrollObserver(isVisibleProp && activeTab !== TAB_CART && !isSideBar);

  const [ariaHidden, setAriaHidden] = useState(modalCount > 0);
  const [isScrolledOut, setIsScrolledOut] = useState(false);
  const [isVisible, setIsVisible] = useState(isVisibleProp);
  const [transitionVisibility, setTransitionVisibility] = useState(true);

  const tabBarRef = useRef(null);
  const tabListRef = useRef(null);
  const { activeTabElement, reportActiveTab } = useActiveTab();
  const { pressedTab, isLifted, pressHandlers } = usePressedTab(activeTabElement);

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

  const { activeColorScheme } = useColorScheme();

  const reportStatusColumn = useCallback(() => {
    const property = isIndividual
      ? '--sg-components-tabBar-background'
      : '--sg-palette-background-default';

    updateStatusColumn(isSideBar && isVisible ? getCSSCustomProp(property) : null);
  }, [isIndividual, isSideBar, isVisible, updateStatusColumn]);

  // Effect to adapt the status icons to the column while the tab bar covers it
  useEffect(() => {
    reportStatusColumn();
  }, [activeColorScheme, reportStatusColumn]);

  useEffect(() => {
    UIEvents.addListener(PREVIEW_STYLING_APPLIED_EVENT, reportStatusColumn);

    return () => {
      UIEvents.removeListener(PREVIEW_STYLING_APPLIED_EVENT, reportStatusColumn);
    };
  }, [reportStatusColumn]);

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
  const handleTransitionEnd = useCallback(({ target }) => {
    if (target === tabBarRef.current || target === tabListRef.current) {
      setTransitionVisibility(!isScrolledOut);
    }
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
    const transitionState = [
      transitionClasses.base,
      isScrolledOut ? transitionClasses.out : transitionClasses.in,
      !isIndividual && classes.transitionSystem,
    ];
    const isGlassFading = style === 'ios' && transitionClasses === transitionsMap.fade;

    const container = cx(
      'theme__tab-bar__container',
      classes.tabBarContainerBase,
      !isGlassFading && transitionState,
      `transition-${!hideOnScroll ? 'none' : transition}`,
      isScrolledOut ? 'transition-hidden' : 'transition-visible',
      transitionVisibility ? 'visible' : 'hidden',
      {
        // 'variant-docked' is kept for backwards compatibility with custom
        // styling; 'variant-fixed' is the new vocabulary. Both are emitted.
        'variant-docked': variant !== 'floating',
        'variant-fixed': variant !== 'floating',
        'variant-floating': variant === 'floating',
        [classes.tabBarContainerFixed]: isIndividual && variant !== 'floating',
        [classes.tabBarContainerBorder]: variant !== 'floating' && borderEnabled && !isSideBar,
        [classes.tabBarContainerFloating]: isIndividual && variant === 'floating',
        [classes.tabBarContainerIos]: style === 'ios',
        [classes.tabBarContainerAndroid]: style === 'android',
        [classes.tabBarContainerSide]: isSideBar,
        [classes.tabBarContainerIosSide]: isSideBar && style === 'ios',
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
        [classes.tabBarFixed]: isIndividual && variant !== 'floating',
        [classes.tabBarFloating]: isIndividual && variant === 'floating',
        [classes.tabBarFloatingAndroid]: isIndividual && variant === 'floating' && isAndroidStyle,
        [classes.tabBarSide]: isIndividual && isSideBar,
        [classes.tabBarIos]: style === 'ios',
        [classes.tabBarIosGlass]: style === 'ios' && (!isSideBar || TAB_BAR_COLUMN_GLASS),
        [classes.tabBarIosSide]: isSideBar && style === 'ios',
        [classes.tabBarAndroid]: style === 'android',
      },
      isGlassFading && transitionState,
      style === 'ios' && classes.tabBarIosZoom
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
    classes.tabBarContainerIos,
    classes.tabBarContainerIosSide,
    classes.tabBarContainerAndroid,
    classes.tabBarFixed,
    classes.tabBarFloating,
    classes.tabBarFloatingAndroid,
    classes.tabBarSide,
    classes.tabBarIos,
    classes.tabBarIosGlass,
    classes.tabBarIosSide,
    classes.tabBarIosZoom,
    classes.tabBarAndroid,
    classes.transitionSystem,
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
    isIndividual,
    isAndroidStyle,
    style,
    cx,
  ]);

  return (
    <div
      className={cx(classes.keyboardWrapper, 'theme__tab-bar__wrapper', {
        [classes.hidden]: isShrunkByKeyboard,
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
            className={cx(tabBarClasses.component, isLifted && classes.tabBarIosZoomed)}
            data-test-id="tabBar"
            data-tab-bar-style={style}
            ref={tabListRef}
            role="tablist"
            aria-orientation={isSideBar ? 'vertical' : undefined}
            aria-hidden={ariaHidden}
            data-pressing={pressedTab ? '' : undefined}
            {...(style === 'ios' && pressHandlers)}
          >
            {!isIndividual && (
              <TabBarHighlight
                key={isSideBar ? 'vertical' : 'horizontal'}
                tabBarStyle={style}
                tabBarRef={tabListRef}
                activeTab={activeTabElement}
                pressedTab={pressedTab}
                isLifted={isLifted}
              />
            )}
            <TabBarHighlightContext.Provider value={isIndividual ? null : reportActiveTab}>
              {items.map((item, index) => renderItem(item, index, activeTab, path))}
              {orphanTabTypes.map(type => renderOrphanPortals(type, activeTab, path))}
            </TabBarHighlightContext.Provider>
          </div>
        </div>
      </SurroundPortals>
    </div>
  );
};

TabBar.propTypes = {
  modalCount: PropTypes.number.isRequired,
  path: PropTypes.string.isRequired,
  activeTab: PropTypes.string,
  isEnabled: PropTypes.bool,
  isVisible: PropTypes.bool,
  updateStatusColumn: PropTypes.func,
};

TabBar.defaultProps = {
  activeTab: null,
  isVisible: true,
  isEnabled: true,
  updateStatusColumn: () => {},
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
