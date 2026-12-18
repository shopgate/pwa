import { isIos } from '@shopgate/pwa-common/selectors/client';
import { appSupportsInAppBrowserColors } from '@shopgate/engage/core/helpers';
import { UIEvents } from '@shopgate/engage/core/events';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { PREVIEW_STATUS_BAR_STYLE_EVENT } from '@shopgate/engage/admin-preview/constants';
import { updateLegacyNavigationBar } from '../../helpers/updateLegacyNavigationBar';
import updateStatusBarBackground, {
  coverStatusColumn,
  updateStatusColumnBackground,
} from '../updateStatusBarBackground';

jest.mock('../../helpers/updateLegacyNavigationBar', () => ({
  getStatusBarStyle: jest.requireActual('../../helpers/updateLegacyNavigationBar').getStatusBarStyle,
  updateLegacyNavigationBar: jest.fn(),
}));

jest.mock('@shopgate/engage/admin-preview/helpers', () => ({
  isFrontendSettingsAdminPreviewActive: jest.fn(() => false),
}));

jest.mock('@shopgate/native-modules', () => ({
  isAvailable: jest.fn(() => false),
}));

jest.mock('@shopgate/pwa-common/selectors/client', () => ({
  isIos: jest.fn().mockReturnValue(true),
}));

jest.mock('@shopgate/engage/core/helpers', () => ({
  appSupportsAndroidEdgeToEdge: jest.fn(() => false),
  appSupportsInAppBrowserColors: jest.fn(() => false),
}));

jest.mock('@shopgate/engage/styles/helpers/cssCustomProperties', () => ({
  getCSSCustomProp: jest.fn(key => ({
    '--sg-components-appBar-background': '#1c1c1e',
    '--sg-components-appBar-color': 'rgb(255, 204, 0)',
    '--sg-palette-background-default': '#000000',
  }[key])),
}));

describe('engage > core > actions > updateStatusBarBackground()', () => {
  const color = '#000';
  const state = { some: 'state' };
  const getState = jest.fn().mockReturnValue(state);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should do nothing when the device does not run with iOS', () => {
    isIos.mockReturnValueOnce(false);
    updateStatusBarBackground(color)(null, getState);
    expect(isIos).toHaveBeenCalledWith(state);
    expect(updateLegacyNavigationBar).not.toHaveBeenCalled();
  });

  it('should call the updateLegacyNavigationBar helper with the passed color', () => {
    updateStatusBarBackground(color)(null, getState);
    expect(isIos).toHaveBeenCalledWith(state);
    expect(updateLegacyNavigationBar).toHaveBeenCalledTimes(1);
    expect(updateLegacyNavigationBar).toHaveBeenCalledWith({
      statusBarBackground: color,
      isDefault: false,
    });
  });

  it('should call the updateLegacyNavigationBar helper with the isDefault flag', () => {
    updateStatusBarBackground(null, true)(null, getState);
    expect(isIos).toHaveBeenCalledWith(state);
    expect(updateLegacyNavigationBar).toHaveBeenCalledTimes(1);
    expect(updateLegacyNavigationBar).toHaveBeenCalledWith({
      isDefault: true,
    });
  });

  it('should call the updateLegacyNavigationBar helper with just the isDefault property when no color was passed', () => {
    updateStatusBarBackground()(null, getState);
    expect(isIos).toHaveBeenCalledWith(state);
    expect(updateLegacyNavigationBar).toHaveBeenCalledTimes(1);
    expect(updateLegacyNavigationBar).toHaveBeenCalledWith({ isDefault: false });
  });

  it('should pass the colors of the app bar when the app themes its in-app browser', () => {
    appSupportsInAppBrowserColors.mockReturnValueOnce(true);
    updateStatusBarBackground('transparent')(null, getState);
    expect(updateLegacyNavigationBar).toHaveBeenCalledWith({
      statusBarBackground: 'transparent',
      inAppBrowser: {
        styles: {
          background: '#1C1C1E',
          color: '#FFCC00',
          contentBackground: '#000000',
        },
        statusBarStyle: 'light',
      },
      isDefault: false,
    });
  });

  it('should call the updateLegacyNavigationBar helper on Android when the app themes its in-app browser', () => {
    isIos.mockReturnValueOnce(false);
    appSupportsInAppBrowserColors.mockReturnValueOnce(true);
    updateStatusBarBackground(color)(null, getState);
    expect(updateLegacyNavigationBar).toHaveBeenCalledTimes(1);
  });

  describe('status column', () => {
    /**
     * Runs thunks like the store does.
     * @param {Function} action The thunk.
     * @returns {*}
     */
    const dispatch = action => action(dispatch, getState);

    afterEach(() => {
      dispatch(coverStatusColumn(false));
      dispatch(updateStatusColumnBackground(null));
      document.documentElement.removeAttribute('data-side-bar');
    });

    it('should base the status icons on the column while the tab bar covers it', () => {
      dispatch(updateStatusBarBackground('#12264d'));
      dispatch(updateStatusColumnBackground('#ffffff'));

      expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
        statusBarBackground: '#12264d',
        statusBarStyle: 'dark',
        isDefault: false,
      });

      dispatch(updateStatusColumnBackground('#000000'));

      expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
        statusBarBackground: '#12264d',
        statusBarStyle: 'light',
        isDefault: false,
      });
    });

    it('should return to the status bar color when the tab bar leaves the column', () => {
      dispatch(updateStatusBarBackground('#12264d'));
      dispatch(updateStatusColumnBackground('#ffffff'));
      dispatch(updateStatusColumnBackground(null));

      expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
        statusBarBackground: '#12264d',
        isDefault: false,
      });
    });

    it('should keep the status bar hidden for a transparent color', () => {
      dispatch(updateStatusColumnBackground('#ffffff'));
      dispatch(updateStatusBarBackground('transparent'));

      expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
        statusBarBackground: 'transparent',
        isDefault: false,
      });
    });

    it('should not bring the color back after a reset until a new one is set', () => {
      dispatch(updateStatusBarBackground('#12264d'));
      dispatch(updateStatusBarBackground());
      updateLegacyNavigationBar.mockClear();
      dispatch(updateStatusColumnBackground('#ffffff'));
      expect(updateLegacyNavigationBar).not.toHaveBeenCalled();

      dispatch(updateStatusBarBackground('#12264d'));
      expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
        statusBarBackground: '#12264d',
        statusBarStyle: 'dark',
        isDefault: false,
      });
    });

    it('should not update the status bar when the column color stays the same', () => {
      dispatch(updateStatusColumnBackground('#ffffff'));
      updateLegacyNavigationBar.mockClear();
      dispatch(updateStatusColumnBackground('#ffffff'));

      expect(updateLegacyNavigationBar).not.toHaveBeenCalled();
    });

    describe('covered by an overlay', () => {
      const APP_BAR = '#ffffff';

      beforeEach(() => {
        document.documentElement.setAttribute('data-side-bar', 'right');
        dispatch(updateStatusColumnBackground('#ffffff'));
        dispatch(updateStatusBarBackground(APP_BAR));
        updateLegacyNavigationBar.mockClear();
      });

      it('should base the status icons on the page background until the overlay is gone', () => {
        dispatch(coverStatusColumn(true));
        dispatch(updateStatusBarBackground(APP_BAR));
        expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith(
          expect.objectContaining({ statusBarStyle: 'light' })
        );

        dispatch(coverStatusColumn(false));
        expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith(
          expect.objectContaining({ statusBarStyle: 'dark' })
        );
      });

      it('should keep the page background when the column color changes meanwhile', () => {
        dispatch(coverStatusColumn(true));
        dispatch(updateStatusColumnBackground('#eeeeee'));

        expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith(
          expect.objectContaining({ statusBarStyle: 'light' })
        );
      });

      it('should return to the status bar color when the column disappears meanwhile', () => {
        dispatch(coverStatusColumn(true));
        document.documentElement.removeAttribute('data-side-bar');
        dispatch(updateStatusColumnBackground(null));

        expect(updateLegacyNavigationBar).toHaveBeenLastCalledWith({
          statusBarBackground: APP_BAR,
          isDefault: false,
        });
      });

      it('should not do anything on devices without a status column', () => {
        document.documentElement.removeAttribute('data-side-bar');
        dispatch(coverStatusColumn(true));
        dispatch(coverStatusColumn(false));

        expect(updateLegacyNavigationBar).not.toHaveBeenCalled();
      });
    });
  });

  describe('frontend settings preview', () => {
    const listener = jest.fn();

    /**
     * Runs thunks like the store does.
     * @param {Function} action The thunk.
     * @returns {*}
     */
    const dispatch = action => action(dispatch, getState);

    beforeEach(() => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(true);
      UIEvents.addListener(PREVIEW_STATUS_BAR_STYLE_EVENT, listener);
    });

    afterEach(() => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(false);
      UIEvents.removeListener(PREVIEW_STATUS_BAR_STYLE_EVENT, listener);
      dispatch(coverStatusColumn(false));
      dispatch(updateStatusColumnBackground(null));
      document.documentElement.removeAttribute('data-side-bar');
    });

    it.each([
      ['light', '#12264d'],
      ['dark', '#ffffff'],
      ['none', 'transparent'],
    ])('should report the %s style for %s', (style, background) => {
      dispatch(updateStatusBarBackground(background));

      expect(listener).toHaveBeenLastCalledWith(style);
    });

    it('should report the style of the column while the tab bar covers it', () => {
      dispatch(updateStatusBarBackground('#ffffff'));
      dispatch(updateStatusColumnBackground('#000000'));

      expect(listener).toHaveBeenLastCalledWith('light');

      dispatch(updateStatusColumnBackground(null));

      expect(listener).toHaveBeenLastCalledWith('dark');
    });

    it('should report the style without sending it to an app that would not receive it', () => {
      isIos.mockReturnValueOnce(false);
      dispatch(updateStatusBarBackground('#12264d'));

      expect(listener).toHaveBeenLastCalledWith('light');
      expect(updateLegacyNavigationBar).not.toHaveBeenCalled();
    });

    it('should report nothing when the status bar is reset', () => {
      dispatch(updateStatusBarBackground());

      expect(listener).not.toHaveBeenCalled();
    });

    it('should report nothing outside the preview', () => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(false);
      dispatch(updateStatusBarBackground('#12264d'));

      expect(listener).not.toHaveBeenCalled();
    });
  });
});
