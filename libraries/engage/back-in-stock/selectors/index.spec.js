import { appConfig } from '@shopgate/engage';
import { hasNewServices, hasSGJavaScriptBridge, hasWebBridge } from '@shopgate/engage/core/helpers';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { getIsBackInStockEnabled } from './index';

jest.mock('@shopgate/engage', () => ({ appConfig: {} }));
jest.mock('@shopgate/engage/product', () => ({ makeGetProductByCharacteristics: jest.fn() }));
jest.mock('@shopgate/engage/core/selectors', () => ({ getClientInformation: jest.fn() }));
jest.mock('@shopgate/engage/core/helpers', () => ({
  hasNewServices: jest.fn(),
  hasSGJavaScriptBridge: jest.fn(),
  hasWebBridge: jest.fn(),
}));
jest.mock('@shopgate/engage/admin-preview/helpers', () => ({
  isFrontendSettingsAdminPreviewActive: jest.fn(),
}));

/**
 * @param {Object} [clientInformation] The client information.
 * @returns {boolean}
 */
const isEnabled = (clientInformation = {}) =>
  getIsBackInStockEnabled.resultFunc(clientInformation, 'granted');

describe('getIsBackInStockEnabled', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    appConfig.showBackInStock = true;
    hasNewServices.mockReturnValue(false);
    isFrontendSettingsAdminPreviewActive.mockReturnValue(false);
  });

  describe('on the web bridge', () => {
    beforeEach(() => {
      hasWebBridge.mockReturnValue(true);
      hasSGJavaScriptBridge.mockReturnValue(true);
    });

    it('is disabled outside of the frontend settings preview', () => {
      expect(isEnabled()).toBe(false);
    });

    it('is enabled in the frontend settings preview when the merchant turned it on', () => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(true);

      expect(isEnabled()).toBe(true);
    });

    it('is disabled in the frontend settings preview when the merchant turned it off', () => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(true);
      appConfig.showBackInStock = false;

      expect(isEnabled()).toBe(false);
    });

    it('is disabled in the frontend settings preview with the new services', () => {
      isFrontendSettingsAdminPreviewActive.mockReturnValue(true);
      hasNewServices.mockReturnValue(true);

      expect(isEnabled()).toBe(false);
    });
  });

  describe('in the app', () => {
    beforeEach(() => {
      hasWebBridge.mockReturnValue(false);
      hasSGJavaScriptBridge.mockReturnValue(true);
    });

    it('is enabled on supported app versions', () => {
      expect(isEnabled({ codebaseVersion: '11.0.0' })).toBe(true);
    });

    it('is disabled on older app versions', () => {
      expect(isEnabled({ codebaseVersion: '10.9.0' })).toBe(false);
    });
  });
});
