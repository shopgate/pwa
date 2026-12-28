import { hasSGJavaScriptBridge } from '@shopgate/engage/core/helpers';
import { APP_FEATURE_PUSH_OPT_IN } from '@shopgate/engage/core/constants';
import { appSupportsPushOptIn } from '../appFeatures';

jest.mock('@shopgate/engage/core/helpers', () => ({
  hasSGJavaScriptBridge: jest.fn().mockReturnValue(true),
  hasWebBridge: jest.fn().mockReturnValue(false),
  hasNewServices: jest.fn().mockReturnValue(false),
  isAndroidOs: false,
}));

describe('App Features', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    delete window.SGAppInfo;
  });

  describe('appSupportsPushOptIn()', () => {
    it('should return true in development', () => {
      hasSGJavaScriptBridge.mockReturnValueOnce(false);

      expect(appSupportsPushOptIn()).toBe(true);
    });

    it('should return false when SGAppInfo object does not exist', () => {
      expect(appSupportsPushOptIn()).toBe(false);
    });

    it('should return false when SGAppInfo object does not contain feature flags', () => {
      window.SGAppInfo = {
        moduleInfo: {
          Push: [1],
        },
      };

      expect(appSupportsPushOptIn()).toBe(false);
    });

    it('should return false when the push feature flags do not contain the optIn flag', () => {
      window.SGAppInfo = {
        featureFlags: {
          Push: {
            1: {
              flags: [],
            },
          },
        },
      };

      expect(appSupportsPushOptIn()).toBe(false);
    });

    it('should return true when the push feature flags contain the optIn flag', () => {
      window.SGAppInfo = {
        featureFlags: {
          Push: {
            1: {
              flags: [APP_FEATURE_PUSH_OPT_IN],
            },
          },
        },
      };

      expect(appSupportsPushOptIn()).toBe(true);
    });
  });
});
