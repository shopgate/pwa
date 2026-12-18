import React, {
  Fragment, PureComponent, useEffect, useMemo, useRef,
} from 'react';
import ReactDOM from 'react-dom';
import PropTypes from 'prop-types';
import { Portal } from '@shopgate/pwa-common/components';
import {
  APP_BAR_DEFAULT_BEFORE,
  APP_BAR_DEFAULT,
  APP_BAR_DEFAULT_AFTER,
} from '@shopgate/pwa-common/constants/Portals';
import {
  withRoute, withApp, INDEX_PATH, router,
} from '@shopgate/engage/core';
import { i18n } from '@shopgate/engage/core/helpers';
import { UIEvents } from '@shopgate/engage/core/events';
import { PREVIEW_STYLING_APPLIED_EVENT } from '@shopgate/engage/admin-preview/constants';
import { getCSSCustomProp, useColorScheme } from '@shopgate/engage/styles';
import { ViewContext } from '@shopgate/engage/components/View';
import { useSelector } from 'react-redux';
import { getPersistentSearchBarSettings } from '@shopgate/engage/settings/selectors/appSettings';
import { SEARCH_PATTERN } from '@shopgate/engage/search/constants';
import ConfiguredBar from '../../components/ConfiguredBar';
import AppBarHeadline from '../../components/AppBarHeadline';
import SearchBar from '../../../Search/SearchBar';
import { isSearchCoveringStatusBar } from '../../../Search/SearchOverlay/statusBar';
import { useAppBarSettings } from '../../hooks';
import { focusElement } from '../../../../helpers/focus';
import {
  ACTION_BUTTONS_HIDDEN_PATTERNS,
  HEADLINE_HIDDEN_PATTERNS,
  OVERLAY_PAGE_TYPES,
  SEARCH_BAR_PAGE_TYPES,
} from '../../constants';
import AppBarIcon from './components/Icon';
import ProgressBar from './components/ProgressBar';
import connect from './connector';

const NO_CENTER = { center: null };
const EMPTY_PROPS = {};

/**
 * Reads the status bar background of the app bar. The native status bar needs a resolved color
 * value, so it is read from the live custom property rather than passed along as a var() reference.
 * @param {boolean} overlay Whether the app bar overlays the content.
 * @returns {string}
 */
const getStatusBarBackground = overlay => (
  overlay ? 'transparent' : getCSSCustomProp('--sg-components-appBar-background')
);

/**
 * The AppBarDefault component.
 */
class AppBarDefault extends PureComponent {
  static propTypes = {
    app: PropTypes.shape().isRequired,
    appBarSettings: PropTypes.shape().isRequired,
    floating: PropTypes.bool.isRequired,
    overlay: PropTypes.bool.isRequired,
    resetStatusBar: PropTypes.func.isRequired,
    route: PropTypes.shape().isRequired,
    setFocus: PropTypes.bool.isRequired,
    showActions: PropTypes.bool.isRequired,
    updateStatusBar: PropTypes.func.isRequired,
    'aria-hidden': PropTypes.bool,
    below: PropTypes.node,
    center: PropTypes.node,
    logo: PropTypes.bool,
    searchBar: PropTypes.shape({
      hideOnScroll: PropTypes.bool,
      query: PropTypes.string,
    }),
    title: PropTypes.string,
  };

  static defaultProps = {
    'aria-hidden': null,
    below: null,
    center: undefined,
    logo: false,
    searchBar: null,
    title: null,
  };

  /**
   * @param {Object} props The component props
   */
  constructor(props) {
    super(props);
    this.state = {
      target: document.getElementById('AppHeader'),
    };
  }

  /**
   * Sets the target if it hasn't been set before.
   */
  componentDidMount() {
    let { target } = this.state;

    if (!target) {
      target = document.getElementById('AppHeader');
      this.setState({ target: target || null });
    }

    if (this.props.setFocus && target && !this.hasHeadline()) {
    // Set the focus to the app bar title or else to the first focusable element for screen readers.
      const focusable = target.querySelector('.theme__app-bar__title') || target.querySelector('button:not([aria-hidden="true"]), [tabindex]:not([tabindex="-1"])');

      if (focusable) {
        focusElement(focusable);
      }
    }

    if (this.props.route.visible) {
      this.updateStatusBar();

      if (this.props.title) {
        if (this.props.route.state.title !== this.props.title) {
          router.update(this.props.route.id, { title: i18n.text(this.props.title) });
        }
      }
    }
  }

  /**
   * Syncs the colors of the device status bar with the colors of the AppBar when it came visible.
   * @param {Object} prevProps The previous component props.
   */
  componentDidUpdate(prevProps) {
    if (!this.props.route.visible) {
      // Only visible app bars trigger color syncing.
      return;
    }

    const routeDidEnter =
      prevProps.route.visible === false && this.props.route.visible === true;
    const engageDidEnter =
      prevProps.app.isVisible === false && this.props.app.isVisible === true;
    const engageWillLeave =
      prevProps.app.isVisible === true && this.props.app.isVisible === false;

    if (routeDidEnter || engageDidEnter || prevProps.overlay !== this.props.overlay) {
      // Sync the colors of the app bar when the route with the bar came visible.
      this.updateStatusBar();
    }

    if (engageWillLeave) {
      // Reset the status bar when Engage goes into the background.
      this.props.resetStatusBar();
    }

    if (prevProps.title !== this.props.title && this.props.route.state.title !== this.props.title) {
      router.update(this.props.route.id, { title: i18n.text(this.props.title) });
    }
  }

  /**
   * @returns {boolean} Whether the page title is shown in the center of the header.
   */
  hasHeadline() {
    const {
      overlay, logo, center, route, title,
    } = this.props;
    return !!title && !overlay && !logo && center === undefined
      && !HEADLINE_HIDDEN_PATTERNS.includes(route.pattern);
  }

  /**
   * Updates the status bar styling.
   */
  updateStatusBar() {
    const { pathname } = this.props.route;
    /**
     * The settings for the startpage need to be preserved within the statusbar to optimize
     * the initial rendering at the app start.
     */
    this.props.updateStatusBar(
      getStatusBarBackground(this.props.overlay),
      pathname === INDEX_PATH
    );
  }

  /**
   * @returns {JSX}
   */
  render() {
    const {
      app,
      appBarSettings,
      floating,
      overlay,
      resetStatusBar,
      route,
      searchBar,
      setFocus,
      showActions,
      updateStatusBar,
      ...barProps
    } = this.props;

    if (!route.visible || !this.state.target) {
      return null;
    }

    const headline = this.hasHeadline()
      ? <AppBarHeadline title={i18n.text(barProps.title || '')} focus={setFocus} />
      : null;

    const portalProps = {
      floating,
      overlay,
    };

    const below = (
      <Fragment key="below">
        {searchBar && (
          <SearchBar
            query={searchBar.query}
            hideOnScroll={searchBar.hideOnScroll}
            overlay={overlay}
          />
        )}
        {barProps.below}
        {!overlay && <ProgressBar />}
      </Fragment>
    );

    return (
      <>
        {ReactDOM.createPortal(
          <>
            <Portal name={APP_BAR_DEFAULT_BEFORE} props={portalProps} />
            <Portal name={APP_BAR_DEFAULT} props={portalProps}>
              <ConfiguredBar
                {...barProps}
                center={headline || barProps.center}
                settings={appBarSettings}
                floating={floating}
                overlay={overlay}
                showActions={showActions}
                below={below}
                aria-hidden={barProps['aria-hidden']}
              />
            </Portal>
            <Portal name={APP_BAR_DEFAULT_AFTER} props={portalProps} />
          </>,
          this.state.target
        )}
      </>
    );
  }
}

/**
 * The AppBarDefaultWithContext component.
 * @param {Object} props The component props.
 * @returns {JSX}
 */
const AppBarDefaultWithContext = ({ actionButtons, ...props }) => {
  const appBarSettings = useAppBarSettings();
  const { pattern } = props.route;
  const { home, product } = appBarSettings.floating;
  const floating = appBarSettings.variant === 'floating' && (home || product);
  const overlay = floating && !!appBarSettings.floating[OVERLAY_PAGE_TYPES[pattern]];
  const showActions = actionButtons && !ACTION_BUTTONS_HIDDEN_PATTERNS.includes(pattern);
  const searchBarSettings = useSelector(getPersistentSearchBarSettings);
  const searchBarPage = SEARCH_BAR_PAGE_TYPES[pattern];
  const isSearch = pattern === SEARCH_PATTERN;
  const showSearchBar = !!(actionButtons && searchBarPage && searchBarSettings[searchBarPage]);
  const searchQuery = isSearch ? props.route.query?.s || '' : '';
  const searchBar = useMemo(() => (showSearchBar ? {
    query: searchQuery,
    hideOnScroll: searchBarSettings.hideOnScroll,
  } : null), [searchBarSettings.hideOnScroll, searchQuery, showSearchBar]);
  const titleProps = searchBar && isSearch ? NO_CENTER : EMPTY_PROPS;

  const { route, updateStatusBar } = props;
  const { activeColorScheme } = useColorScheme();
  const syncedColorScheme = useRef(activeColorScheme);

  useEffect(() => {
    if (syncedColorScheme.current === activeColorScheme) {
      return;
    }

    syncedColorScheme.current = activeColorScheme;

    if (route.visible && !isSearchCoveringStatusBar()) {
      updateStatusBar(getStatusBarBackground(overlay), route.pathname === INDEX_PATH);
    }
  }, [activeColorScheme, overlay, route, updateStatusBar]);

  useEffect(() => {
    /**
     * Reports the colors of the app bar again after the theme editor changed them, unless the
     * search covers the status bar and reports its own header.
     */
    const handleStylingApplied = () => {
      if (route.visible && !isSearchCoveringStatusBar()) {
        updateStatusBar(getStatusBarBackground(overlay), route.pathname === INDEX_PATH);
      }
    };

    UIEvents.addListener(PREVIEW_STYLING_APPLIED_EVENT, handleStylingApplied);

    return () => {
      UIEvents.removeListener(PREVIEW_STYLING_APPLIED_EVENT, handleStylingApplied);
    };
  }, [overlay, route, updateStatusBar]);

  return (
    <ViewContext.Consumer>
      {({ ariaHidden }) => (
        <AppBarDefault
          {...props}
          {...titleProps}
          searchBar={searchBar}
          appBarSettings={appBarSettings}
          floating={floating}
          overlay={overlay}
          showActions={showActions}
          aria-hidden={ariaHidden}
        />
      )}
    </ViewContext.Consumer>
  );
};

AppBarDefaultWithContext.propTypes = {
  route: PropTypes.shape().isRequired,
  updateStatusBar: PropTypes.func.isRequired,
  actionButtons: PropTypes.bool,
};

AppBarDefaultWithContext.defaultProps = {
  actionButtons: true,
};

const WrappedComponent = withApp(withRoute(connect(AppBarDefaultWithContext), { prop: 'route' }));

WrappedComponent.Icon = AppBarIcon;

export default WrappedComponent;
