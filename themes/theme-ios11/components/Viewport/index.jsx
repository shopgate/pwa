import React from 'react';
import PropTypes from 'prop-types';
import debounce from 'lodash/debounce';
import {
  injectGlobal,
  makeStyles,
  setViewportHeight,
  responsiveMediaQuery,
} from '@shopgate/engage/styles';
import { Footer } from '@shopgate/engage/components';
import { LiveMessenger } from '@shopgate/engage/a11y';
import { applyScrollContainer, hasWebBridge } from '@shopgate/engage/core/helpers';
import { isAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import AppTextsRemount from '@shopgate/engage/admin-preview/components/AppTextsRemount';
import TabBar from 'Components/TabBar';
import SearchOverlay from '../Search/SearchOverlay';
import CategoryDrawer from '../CategoryDrawer';

injectGlobal({
  html: {
    '--page-background-color': 'var(--sg-palette-background-default)',
    '--tabbar-height': '0px',
    '--app-bar-height': '0px',
  },
  ':where(#AppContent) .engage__view__content__scrollable-content': {
    paddingTop: 'var(--sg-search-bar-height, 0px)',
  },
  '#AppHeader[data-overlay]': {
    position: 'absolute',
    left: 0,
    right: 0,
    pointerEvents: 'none',
  },
});

const useStyles = makeStyles()({
  viewport: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    overflow: applyScrollContainer() ? 'hidden' : 'inherit',
    position: 'relative',
    // In the admin preview iframe (Safari) `100vw` includes the vertical scrollbar
    // width, overflowing the iframe body and producing spurious double scrollbars.
    width: isAdminPreviewActive() || hasWebBridge() ? '100%' : '100vw',
  },
  content: {
    flexGrow: 1,
    position: 'relative',
    zIndex: 0,
    ...(hasWebBridge() ? {
      display: 'flex',
      justifyContent: 'center',
    } : {}),
    [responsiveMediaQuery('>xs', { webOnly: true })]: {
      maxWidth: 1300,
      margin: '0 auto',
    },
  },
  header: {
    top: 0,
    flexShrink: 1,
    position: hasWebBridge() ? 'sticky' : 'relative',
    zIndex: 1,
  },
});

window.onresize = debounce(() => {
  setViewportHeight();
}, 200);

setViewportHeight();

/**
 * The Viewport component.
 * @param {Object} props The component props.
 * @returns {JSX}
 */
const Viewport = (props) => {
  const { classes, cx } = useStyles();

  return (
    <main className={cx(classes.viewport, 'theme__viewport')} role="main" itemScope itemProp="http://schema.org/MobileApplication">
      <LiveMessenger />
      <header className={classes.header} id="AppHeader" />
      <section className={classes.content} id="AppContent">
        {props.children}
      </section>
      <Footer>
        <AppTextsRemount>
          <TabBar />
        </AppTextsRemount>
      </Footer>
      <SearchOverlay />
      <CategoryDrawer />
    </main>
  );
};

Viewport.propTypes = {
  children: PropTypes.node.isRequired,
};

export default Viewport;
