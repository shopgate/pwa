import { appConfig } from '@shopgate/engage';
import { appSupportsCookieConsent } from '@shopgate/engage/core/helpers';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';

export { track } from '@shopgate/pwa-tracking/helpers';

/**
 * Determines if the menu entries to the privacy settings page are visible.
 * @returns {boolean}
 */
export const isPrivacySettingsEntryVisible = () =>
  !!appConfig?.cookieConsent?.isCookieConsentActivated
  && (appSupportsCookieConsent() || isFrontendSettingsAdminPreviewActive());
