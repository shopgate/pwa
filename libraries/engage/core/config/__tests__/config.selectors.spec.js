import { makeGetMerchantSettings } from '../config.selectors';

describe('engage > core > config > selectors', () => {
  const mockedState = {
    settings: {
      config: {
        merchantSettings: {
          foo: 'bar',
        },
      },
    },
  };

  describe('makeGetMerchantSettingsState()', () => {
    let getMerchantSettings;

    beforeEach(() => {
      getMerchantSettings = makeGetMerchantSettings();
    });

    it('should return an empty object without a config', () => {
      expect(getMerchantSettings({})).toEqual({});
    });

    it('should return the merchant settings', () => {
      expect(getMerchantSettings(mockedState)).toEqual({
        ...mockedState.settings.config.merchantSettings,
      });
    });
  });
});
