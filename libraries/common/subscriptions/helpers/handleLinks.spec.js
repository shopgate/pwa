import { openPageExtern, openPage } from '@shopgate/pwa-core';
import openPageCommand from '@shopgate/pwa-core/commands/openPage';
import showTab from '@shopgate/pwa-core/commands/showTab';
import { isAvailable, InAppBrowser } from '@shopgate/native-modules';
import { hasWebBridge, hasSGJavaScriptBridge, logger } from '@shopgate/engage/core/helpers';
import {
  isShopLink,
  isPdfLink,
  sanitizeLink,
  openExternalLink,
} from './handleLinks';

jest.mock('@shopgate/pwa-core', () => ({
  openPageExtern: jest.fn(),
  openPage: jest.fn(),
}));

jest.mock('@shopgate/pwa-core/commands/openPage', () => jest.fn());
jest.mock('@shopgate/pwa-core/commands/showTab', () => jest.fn());

jest.mock('@shopgate/native-modules', () => ({
  isAvailable: jest.fn(() => false),
  InAppBrowser: {
    openLink: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('@shopgate/pwa-common/helpers/config', () => ({
  shopCNAME: 'm.example.com',
}));

jest.mock('@shopgate/engage/core/helpers', () => ({
  hasWebBridge: jest.fn(),
  hasNewServices: jest.fn(() => false),
  hasSGJavaScriptBridge: jest.fn(),
  logger: {
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

global.window.open = jest.fn();

describe('handleLinks helpers', () => {
  beforeAll(() => {
    hasWebBridge.mockReturnValue(false);
    hasSGJavaScriptBridge.mockReturnValue(true);
    delete window.open;
    window.open = jest.fn();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isShopLink()', () => {
    const positives = [
      'http://foo.shopgate.com',
      'https://foo.shopgate.com',
      'http://foo.shopgate.com/page/cms',
      'https://foo.shopgate.com/page/cms',
      'https://m.example.com',
      'http://m.example.com',
      'http://m.example.com/page/cms',
      'https://m.example.com/page/cms',
      'https://M.ExamPle.com/page/CMS',
    ];

    const negatives = [
      'https://example.com/bar',
      'https://example.com',
      'http://shopgate.com/foo',
      'https://shopgate.com/foo',
      'https://www.shopgate.com',
      'http://www.shopgate.com',
      'http://example.com',
      'https://example.com',
      'https://example.com/page/cms',
      '?foo=bar',
    ];

    positives.forEach((href) => {
      it(`should return true for ${href} link`, () => {
        expect(isShopLink(href)).toBe(true);
      });
    });

    negatives.forEach((href) => {
      it(`should return false for ${href} link`, () => {
        expect(isShopLink(href)).toBe(false);
      });
    });
  });

  describe('isPdfLink()', () => {
    it.each([
      'https://example.com/manual.pdf',
      'https://example.com/files/MANUAL.PDF',
      'https://example.com/manual.pdf?version=2',
      'https://example.com/manual.pdf#page=3',
    ])('should return true for %s', (href) => {
      expect(isPdfLink(href)).toBe(true);
    });

    it.each([
      'https://example.com/manual.pdfx',
      'https://example.com/page/manual',
      'https://example.com/image.jpg',
      'https://example.com/download?file=manual.pdf',
      '/media/manual.pdf',
      '',
    ])('should return false for %s', (href) => {
      expect(isPdfLink(href)).toBe(false);
    });
  });

  describe('sanitizeLink()', () => {
    const links = [
      ['http://m.example.com/', 'http://m.example.com'],
      ['/page/title/', '/page/title'],
      ['/page/title', '/page/title'],
      ['tel:1234/', 'tel:1234'],
      ['tel:1234', 'tel:1234'],
      ['mailto:noreply@shopgate.com', 'mailto:noreply@shopgate.com'],
      ['/cart/?coupon=test', '/cart?coupon=test'],
    ];

    it.each(links)(
      'should sanitize %s to %s',
      (input, output) => {
        expect(sanitizeLink(input)).toBe(output);
      }
    );
  });

  describe('openExternalLink', () => {
    const location = 'http://m.me/shopgate';

    it('should call openPageExtern', () => {
      openExternalLink(
        location,
        'ACTION',
        {},
        { target: '_blank' }
      );
      expect(openPageExtern).toBeCalledTimes(1);
      expect(openPageExtern).toBeCalledWith({ src: location });
      expect(openPage).not.toBeCalled();
    });

    it('should call window.open when the web bridge is active', () => {
      hasWebBridge.mockReturnValueOnce(true);
      openExternalLink(
        location,
        'ACTION',
        { router: { currentRoute: { pathname: '' } } }
      );

      expect(window.open).toBeCalledTimes(1);
      expect(window.open).toBeCalledWith(location, '_blank', undefined, true);
      expect(openPageExtern).not.toBeCalled();
      expect(openPage).not.toBeCalled();
    });

    it('should call window.open when the SGJavascriptBridge is not active', () => {
      hasSGJavaScriptBridge.mockReturnValueOnce(false);
      openExternalLink(
        location,
        'ACTION',
        { router: { currentRoute: { pathname: '' } } }
      );

      expect(window.open).toBeCalledTimes(1);
      expect(window.open).toBeCalledWith(location, '_blank', undefined, true);
      expect(openPageExtern).not.toBeCalled();
      expect(openPage).not.toBeCalled();
    });

    describe('PDF links', () => {
      const pdfLocation = 'https://example.com/manual.pdf';
      const state = { router: { currentRoute: { pathname: '' } } };

      beforeEach(() => {
        isAvailable.mockReturnValue(true);
      });

      afterEach(() => {
        isAvailable.mockReturnValue(false);
      });

      it('should open a PDF in the native in-app browser when the app supports it', () => {
        openExternalLink(pdfLocation, 'ACTION', state);

        expect(InAppBrowser.openLink).toBeCalledTimes(1);
        expect(InAppBrowser.openLink).toBeCalledWith({
          url: pdfLocation,
          options: { enableDefaultShare: true },
        });
        expect(showTab).not.toBeCalled();
        expect(openPageCommand).not.toBeCalled();
      });

      it('should fall back to the in-app browser tab when the native in-app browser fails', async () => {
        const error = new Error('openLink failed');
        InAppBrowser.openLink.mockRejectedValueOnce(error);
        openExternalLink(pdfLocation, 'ACTION', state);

        await new Promise((resolve) => { setTimeout(resolve, 0); });

        expect(logger.error).toBeCalledWith(error);
        expect(showTab).toBeCalledTimes(1);
        expect(openPageCommand).toBeCalledTimes(1);
        expect(openPageCommand).toBeCalledWith(expect.objectContaining({
          src: pdfLocation,
          targetTab: 'in_app_browser',
        }));
      });

      it('should open a PDF in the in-app browser tab when the app has no native in-app browser', () => {
        isAvailable.mockReturnValue(false);
        openExternalLink(pdfLocation, 'ACTION', state);

        expect(InAppBrowser.openLink).not.toBeCalled();
        expect(showTab).toBeCalledTimes(1);
        expect(openPageCommand).toBeCalledWith(expect.objectContaining({ src: pdfLocation }));
      });

      it('should open a PDF with target _blank outside of the app', () => {
        openExternalLink(pdfLocation, 'ACTION', state, { target: '_blank' });

        expect(openPageExtern).toBeCalledWith({ src: pdfLocation });
        expect(InAppBrowser.openLink).not.toBeCalled();
      });

      it('should open a PDF with window.open on the website', () => {
        hasWebBridge.mockReturnValueOnce(true);
        openExternalLink(pdfLocation, 'ACTION', state);

        expect(window.open).toBeCalledWith(pdfLocation, '_blank', undefined, true);
        expect(InAppBrowser.openLink).not.toBeCalled();
      });

      it('should open other links in the in-app browser tab', () => {
        openExternalLink('https://example.com/page', 'ACTION', state);

        expect(InAppBrowser.openLink).not.toBeCalled();
        expect(openPageCommand).toBeCalledWith(expect.objectContaining({
          src: 'https://example.com/page',
        }));
      });
    });
  });
});
