import Color from 'color';
import { isAvailable, StatusBar } from '@shopgate/native-modules';
import { broadcastEvent } from '@shopgate/engage/core/commands';
import { isDev } from '@shopgate/engage/core/helpers';
import { UIEvents } from '@shopgate/engage/core/events';
import { isColor } from '@shopgate/engage/styles/theme/utils/color';

/**
 * Resolves the style of the status icons from the color behind them.
 * @param {string} [statusBarBackground] The status bar color.
 * @returns {string|undefined} The style, 'none' for a hidden status bar, undefined without a color.
 */
export const getStatusBarStyle = (statusBarBackground) => {
  if (statusBarBackground === 'transparent') {
    return 'none';
  }

  if (isColor(statusBarBackground)) {
    return Color(statusBarBackground).isDark() ? 'light' : 'dark';
  }

  return undefined;
};

/**
 * Updates the styles of the navigation bar of iOS devices.
 * @param {Object} options Options for the status bar.
 */
export const updateLegacyNavigationBar = (options = {}) => {
  const targetTab = options.targetTab || 'main';
  const { isDefault } = options;
  const styles = {
    ...options.color && { color: options.color },
    ...options.background && { background: options.background },
    ...options.buttonColor && { buttonColor: options.buttonColor },
    ...options.buttonColorDisabled && { buttonColorDisabled: options.buttonColorDisabled },
    ...options.statusBarBackground && { statusBarBackground: options.statusBarBackground },
  };

  if (!styles.statusBarBackground && styles.background) {
    styles.statusBarBackground = styles.background;
  }

  const statusBarStyle = options.statusBarStyle || getStatusBarStyle(styles.statusBarBackground);

  // Status bar update via native-modules deactivated for now since it doesn't work
  // reliable when opening a page inside the In-App-Browser.
  if (false && isAvailable()) {
    const style = statusBarStyle === 'dark' ? 'dark-content' : 'light-content';

    StatusBar.setBarStyle({ style });

    if (styles.statusBarBackground) {
      StatusBar.setBackgroundColor({ color: styles.statusBarBackground });
    }

    return;
  }

  const payload = {
    ...statusBarStyle && { statusBarStyle },
    ...isDefault && { isDefault },
    ...options.inAppBrowser && { inAppBrowser: options.inAppBrowser },
    targetTab,
    styles,
  };
  broadcastEvent({
    event: 'updateNavigationBarStyle',
    parameters: [payload],
  });

  if (isDev) {
    // Dispatch the payload in dev as regular event, so that simulated top inset can adopt the color
    UIEvents.emit('devInternalUpdateStatusBarStyle', payload);
  }
};
