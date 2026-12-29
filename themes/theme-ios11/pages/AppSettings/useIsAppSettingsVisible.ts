import { useSelector } from 'react-redux';
import { hasWebBridge } from '@shopgate/engage/core/helpers';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { getShowAppSettings } from '@shopgate/engage/settings/selectors/appSettings';

/**
 * Tells whether the app settings are available. Browsers have no app permissions, so there only
 * the preview of the theme config shows them.
 * @returns Whether the More page links to the app settings and the page has content.
 */
export const useIsAppSettingsVisible = () => {
  const showAppSettings = useSelector(getShowAppSettings);

  return showAppSettings && (!hasWebBridge() || isFrontendSettingsAdminPreviewActive());
};
