import Color from 'color';
import { isIos } from '@shopgate/pwa-common/selectors/client';
import {
  appSupportsAndroidEdgeToEdge,
  appSupportsInAppBrowserColors,
} from '@shopgate/engage/core/helpers';
import { getCSSCustomProp } from '@shopgate/engage/styles/helpers/cssCustomProperties';
import { isColor } from '@shopgate/engage/styles/theme/utils/color';
import { UIEvents } from '@shopgate/engage/core/events';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { PREVIEW_STATUS_BAR_STYLE_EVENT } from '@shopgate/engage/admin-preview/constants';
import { getStatusBarStyle, updateLegacyNavigationBar } from '../helpers/updateLegacyNavigationBar';

let currentColor = null;
let currentColumnColor = null;
let isColumnCovered = false;

/**
 * Resolves the colors of the configured app bar for the in-app browser of the app. They are
 * independent of the passed status bar color, which can be transparent or belong to another bar.
 * The colors are sent as #RRGGBB, since the Android browser of the app accepts no other notation.
 * @returns {Object|null} The navigation bar styles of the in-app browser.
 */
const getInAppBrowserColors = () => {
  const background = getCSSCustomProp('--sg-components-appBar-background');

  if (!isColor(background)) {
    return null;
  }

  const color = getCSSCustomProp('--sg-components-appBar-color');
  const contentBackground = getCSSCustomProp('--sg-palette-background-default');

  return {
    styles: {
      background: Color(background).hex(),
      ...isColor(color) && { color: Color(color).hex() },
      ...isColor(contentBackground) && { contentBackground: Color(contentBackground).hex() },
    },
    statusBarStyle: Color(background).isDark() ? 'light' : 'dark',
  };
};

/**
 * @returns {boolean} Whether the iPhone Duo shows its status column on the right.
 */
const hasStatusColumn = () => document.documentElement.getAttribute('data-side-bar') === 'right';

/**
 * Resolves the style of the status icons on the status column of the iPhone Duo. The icons are
 * placed on the tab bar or the page background there and not on the passed status bar color.
 * @param {string} color The status bar color. When transparent, the status bar stays hidden.
 * @returns {string|null} The style, null when the status bar color decides.
 */
const getColumnStatusBarStyle = (color) => {
  const columnColor = isColumnCovered && hasStatusColumn()
    ? getCSSCustomProp('--sg-palette-background-default')
    : currentColumnColor;

  if (!color || color === 'transparent' || !isColor(columnColor)) {
    return null;
  }

  return Color(columnColor).isDark() ? 'light' : 'dark';
};

/**
 * Updates the status bar background on iOS and Android devices that support edge-to-edge screens.
 * Apps that theme their in-app browser with the app bar colors receive the update on every device.
 * The frontend settings preview of the admin receives the resolved style of the status icons.
 * @param {string} [color] The background color. Left out when the PWA goes into the background.
 * @param {boolean} isDefault When set, the status bar will init with the color on next app start.
 * @return {Function} A redux thunk.
 */
export default function updateStatusBarBackground(color, isDefault = false) {
  return (dispatch, getState) => {
    currentColor = color || null;

    const statusBarStyle = getColumnStatusBarStyle(color);
    const inAppBrowser = appSupportsInAppBrowserColors() ? getInAppBrowserColors() : null;

    if (color && isFrontendSettingsAdminPreviewActive()) {
      UIEvents.emit(
        PREVIEW_STATUS_BAR_STYLE_EVENT,
        statusBarStyle || getStatusBarStyle(color) || null
      );
    }

    if (!isIos(getState()) && !appSupportsAndroidEdgeToEdge() && !inAppBrowser) {
      return;
    }

    updateLegacyNavigationBar({
      ...color && ({ statusBarBackground: color }),
      ...statusBarStyle && ({ statusBarStyle }),
      ...inAppBrowser && ({ inAppBrowser }),
      isDefault,
    });
  };
}

/**
 * Updates the color of the status column of the iPhone Duo, which decides about the style of the
 * status icons while the tab bar covers the column.
 * @param {string|null} color The color of the column, null when the tab bar doesn't cover it.
 * @return {Function} A redux thunk.
 */
export function updateStatusColumnBackground(color) {
  return (dispatch) => {
    if (color === currentColumnColor) {
      return;
    }

    currentColumnColor = color;

    if (currentColor) {
      dispatch(updateStatusBarBackground(currentColor));
    }
  };
}

/**
 * Lets the page background decide about the status icons on the status column of the iPhone Duo
 * while an overlay covers the column together with the tab bar.
 * @param {boolean} isCovered Whether an overlay covers the column.
 * @return {Function} A redux thunk.
 */
export function coverStatusColumn(isCovered) {
  return (dispatch) => {
    if (isCovered === isColumnCovered) {
      return;
    }

    isColumnCovered = isCovered;

    if (currentColor && hasStatusColumn()) {
      dispatch(updateStatusBarBackground(currentColor));
    }
  };
}
