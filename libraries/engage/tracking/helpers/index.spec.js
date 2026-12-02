import { appConfig } from '@shopgate/engage';
import { appSupportsCookieConsent } from '@shopgate/engage/core/helpers';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { isPrivacySettingsEntryVisible } from './index';

jest.mock('@shopgate/engage', () => ({ appConfig: {} }));
jest.mock('@shopgate/pwa-tracking/helpers', () => ({ track: jest.fn() }));
jest.mock('@shopgate/engage/core/helpers', () => ({ appSupportsCookieConsent: jest.fn() }));
jest.mock('@shopgate/engage/admin-preview/helpers', () => ({
  isFrontendSettingsAdminPreviewActive: jest.fn(),
}));

describe('isPrivacySettingsEntryVisible', () => {
  it.each`
    activated    | appSupport | preview  | expected
    ${true}      | ${true}    | ${false} | ${true}
    ${true}      | ${false}   | ${true}  | ${true}
    ${true}      | ${false}   | ${false} | ${false}
    ${false}     | ${true}    | ${true}  | ${false}
    ${undefined} | ${true}    | ${false} | ${false}
  `('is $expected for activated=$activated, app support=$appSupport, preview=$preview', ({
    activated, appSupport, preview, expected,
  }) => {
    appConfig.cookieConsent = { isCookieConsentActivated: activated };
    appSupportsCookieConsent.mockReturnValue(appSupport);
    isFrontendSettingsAdminPreviewActive.mockReturnValue(preview);

    expect(isPrivacySettingsEntryVisible()).toBe(expected);
  });
});
