/**
 * -------------------------------------------------------------------------
 * ATTENTION:
 * Change this file with caution.
 * Your changes may break the react application!
 * -------------------------------------------------------------------------
 */
import '@shopgate/engage/styles/reset';
import '@shopgate/engage/a11y/styles';
import React from 'react';
import { render } from 'react-dom';
import smoothscroll from 'smoothscroll-polyfill';
import { initialize } from '@shopgate/engage/core';
import { isTextCatalogRoute } from '@shopgate/engage/i18n/catalog/route';
import locales, { extensionTranslations, loadThemeLocale, themeFiles } from './locale';
import reducers from './pages/reducers';
import subscribers from './pages/subscribers';
import Pages from './pages';

(async () => {
  if (isTextCatalogRoute()) {
    const { mountTextCatalogBridge } = await import('@shopgate/engage/i18n/catalog');
    mountTextCatalogBridge({
      themeFiles,
      loadThemeLocale,
      extensionTranslations,
    });
    return;
  }

  const { store } = await initialize(locales, reducers, subscribers);
  smoothscroll.polyfill();
  render(<Pages store={store} />, document.getElementById('root'));
})();
