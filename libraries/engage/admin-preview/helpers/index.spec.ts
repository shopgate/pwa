import {
  detectFrontendSettingsAdminPreview,
  detectPageAdminPreview,
} from './_internal/detection';
import type * as Helpers from './index';
import { isNavigationBlocked } from './index';

jest.mock('./_internal/detection', () => ({
  detectAdminPreview: jest.fn(),
  detectFrontendSettingsAdminPreview: jest.fn(),
  detectPageAdminPreview: jest.fn(),
}));

const detectFrontendSettingsAdminPreviewMock = detectFrontendSettingsAdminPreview as jest.Mock;
const detectPageAdminPreviewMock = detectPageAdminPreview as jest.Mock;

/**
 * Loads a fresh copy of the helpers that uses the real preview detection.
 * @param url The url the app is opened with.
 * @returns The helpers.
 */
const loadHelpersWithDetection = (url: string): typeof Helpers => {
  let helpers: typeof Helpers | undefined;

  window.history.replaceState(null, '', url);
  jest.isolateModules(() => {
    jest.dontMock('./_internal/detection');
    // eslint-disable-next-line global-require
    helpers = require('./index');
  });

  return helpers as typeof Helpers;
};

describe('admin-preview helpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('preview modes', () => {
    afterEach(() => {
      window.history.replaceState(null, '', '/');
    });

    it('recognizes the page preview by its url', () => {
      const helpers = loadHelpersWithDetection('/shopgate-internal-page-preview/123');

      expect(helpers.isAdminPreviewActive()).toBe(true);
      expect(helpers.isPageAdminPreviewActive()).toBe(true);
      expect(helpers.isFrontendSettingsAdminPreviewActive()).toBe(false);
    });

    it('recognizes the frontend settings preview by its url', () => {
      const helpers = loadHelpersWithDetection('/?frontendSettingsPreview=true');

      expect(helpers.isAdminPreviewActive()).toBe(true);
      expect(helpers.isPageAdminPreviewActive()).toBe(false);
      expect(helpers.isFrontendSettingsAdminPreviewActive()).toBe(true);
    });

    it('recognizes no preview in the regular app', () => {
      const helpers = loadHelpersWithDetection('/category/1');

      expect(helpers.isAdminPreviewActive()).toBe(false);
      expect(helpers.isPageAdminPreviewActive()).toBe(false);
      expect(helpers.isFrontendSettingsAdminPreviewActive()).toBe(false);
    });
  });

  describe('isNavigationBlocked', () => {
    it('is true in page admin preview mode', () => {
      detectPageAdminPreviewMock.mockReturnValue(true);

      expect(isNavigationBlocked()).toBe(true);
    });

    it('is false outside of page admin preview mode', () => {
      detectPageAdminPreviewMock.mockReturnValue(false);

      expect(isNavigationBlocked()).toBe(false);
    });

    it('is not affected by frontend settings preview mode', () => {
      detectPageAdminPreviewMock.mockReturnValue(false);
      detectFrontendSettingsAdminPreviewMock.mockReturnValue(true);

      expect(isNavigationBlocked()).toBe(false);
    });

    it('re-evaluates on every call', () => {
      detectPageAdminPreviewMock.mockReturnValue(false);
      expect(isNavigationBlocked()).toBe(false);

      detectPageAdminPreviewMock.mockReturnValue(true);
      expect(isNavigationBlocked()).toBe(true);
    });
  });
});
