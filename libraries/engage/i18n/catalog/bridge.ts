import { ALLOWED_ADMIN_PREVIEW_ORIGINS } from '@shopgate/engage/admin-preview/constants';
import { getReferrerOrigin, isAllowedOrigin } from '@shopgate/engage/admin-preview/helpers';
import { getBuildFile, getBuildLocale, type Locale } from '../helpers/locale';
import { buildTextCatalog } from './builder';
import type { TextCatalogSources } from './types';

/**
 * Message the admin sends to request the catalog.
 */
interface RequestTextCatalogMessage {
  /**
   * Message type.
   */
  type: 'requestTextCatalog';
  /**
   * What the catalog should contain.
   */
  payload?: {
    /**
     * Normalized locales the admin needs default texts for, e.g. `['en-us', 'de-de']`.
     */
    locales?: Locale[];
  };
}

/**
 * Answers the catalog requests of the admin. Announces the catalog to the embedding admin and
 * replies to every requestTextCatalog with textCatalog or textCatalogError.
 * @param sources The theme locale files and the extension translations.
 */
export const mountTextCatalogBridge = (sources: TextCatalogSources) => {
  window.addEventListener('message', async (event: MessageEvent<RequestTextCatalogMessage>) => {
    if (
      !isAllowedOrigin(event.origin, ALLOWED_ADMIN_PREVIEW_ORIGINS)
      || event.source !== window.parent
      || event.data?.type !== 'requestTextCatalog'
    ) {
      return;
    }

    try {
      const catalog = await buildTextCatalog(event.data.payload?.locales ?? [], sources);

      window.parent.postMessage({
        type: 'textCatalog',
        payload: catalog,
      }, event.origin);
    } catch (error) {
      window.parent.postMessage({
        type: 'textCatalogError',
        payload: { message: error instanceof Error ? error.message : String(error) },
      }, event.origin);
    }
  });

  const referrerOrigin = getReferrerOrigin();

  if (isAllowedOrigin(referrerOrigin, ALLOWED_ADMIN_PREVIEW_ORIGINS)) {
    window.parent.postMessage({
      type: 'textCatalogReady',
      payload: {
        features: ['textCatalog'],
        buildLocale: getBuildLocale(),
        buildFile: getBuildFile(),
      },
    }, referrerOrigin);
  }
};
