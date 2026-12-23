/* eslint-disable extra-rules/no-single-line-objects */
import { SCANNER_SCOPE_DEFAULT } from '@shopgate/pwa-core/constants/Scanner';
import { historyReplace, historyPop, historyPush } from '@shopgate/engage/core/actions';
import { fetchPageConfig } from '@shopgate/engage/page/actions';
import { makeGetUnifiedCMSPageData } from '@shopgate/engage/page/selectors';
import { fetchProductsById } from '@shopgate/engage/product';
import { getProductById } from '@shopgate/engage/product/selectors/product';
import { fetchCategory } from '@shopgate/engage/category/actions';
import { getCategory } from '@shopgate/engage/category/selectors';
import { getAllowedQrCodeLink } from '@shopgate/engage/scanner/helpers/getAllowedQrCodeLink';
import {
  QR_CODE_TYPE_HOMEPAGE,
  QR_CODE_TYPE_PRODUCT,
  QR_CODE_TYPE_COUPON,
  QR_CODE_TYPE_CATEGORY,
  QR_CODE_TYPE_SEARCH,
  QR_CODE_TYPE_PAGE,
} from '../constants';
import successHandleScanner from '../action-creators/successHandleScanner';
import { parse2dsQrCode } from '../helpers';
import handleQrCode from './handleQrCode';
import handleSearch from './handleSearch';
import handleNoResults from './handleNoResults';

jest.mock('@shopgate/engage/core/actions', () => ({
  historyReplace: jest.fn(params => ({ type: 'HISTORY_REPLACE', params })),
  historyPop: jest.fn(() => ({ type: 'HISTORY_POP' })),
  historyPush: jest.fn(params => ({ type: 'HISTORY_PUSH', params })),
}));
jest.mock('@shopgate/engage/page/actions', () => ({
  fetchPageConfig: jest.fn(pageId => ({ type: 'FETCH_PAGE', pageId })),
}));
jest.mock('@shopgate/engage/page/selectors', () => ({
  makeGetUnifiedCMSPageData: jest.fn(() => () => null),
}));

jest.mock('@shopgate/engage/product', () => ({
  fetchProductsById: jest.fn(productIds => ({ type: 'FETCH_PRODUCTS', productIds })),
}));
jest.mock('@shopgate/engage/product/selectors/product', () => ({
  getProductById: jest.fn(),
}));
jest.mock('@shopgate/engage/category/actions', () => ({
  fetchCategory: jest.fn(categoryId => ({ type: 'FETCH_CATEGORY', categoryId })),
}));
jest.mock('@shopgate/engage/category/selectors', () => ({
  getCategory: jest.fn(),
}));
jest.mock('../helpers', () => ({
  parse2dsQrCode: jest.fn(),
}));
jest.mock('@shopgate/engage/scanner/helpers/getAllowedQrCodeLink', () => ({
  getAllowedQrCodeLink: jest.fn(),
}));
jest.mock('@shopgate/pwa-core/commands/registerEvents', () => jest.fn());

jest.mock('./handleSearch', () => jest.fn());
jest.mock('./handleNoResults', () => ({
  __esModule: true,
  default: jest.fn((event, message) => message),
}));

const scope = SCANNER_SCOPE_DEFAULT;
const format = 'QR_CODE';
const payload = 'qr.code.from.scanner';

describe('handleQrCode', () => {
  const dispatch = jest.fn(action => action);
  const getState = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('parse2dsQrCode is called with given qr code', () => {
    handleQrCode({ scope, format, payload })(dispatch);
    expect(parse2dsQrCode).toHaveBeenCalledWith(payload);
  });

  describe('unknown link handling', () => {
    it('should trigger "no result" handling when type is undefined', async () => {
      parse2dsQrCode.mockReturnValue(null);
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should trigger "no result" handling when type is unknown', async () => {
      parse2dsQrCode.mockReturnValue({ type: 'unknown' });
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });
  });

  describe('simple link handling', () => {
    it('should navigate to homepage', () => {
      parse2dsQrCode.mockReturnValue({ type: QR_CODE_TYPE_HOMEPAGE, link: '/' });
      handleQrCode({ scope, format, payload })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(historyReplace({
        pathname: '/',
      }));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });

    it('should pass the correct phrase to the search', async () => {
      const data = {
        searchPhrase: 'Food',
      };
      parse2dsQrCode.mockReturnValue({
        type: QR_CODE_TYPE_SEARCH,
        link: '/search?Food',
        data,
      });
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(handleSearch).toHaveBeenCalledWith('Food');
    });

    it('should perform a search and handle it accordingly when something was found', async () => {
      const data = {
        searchPhrase: 'Food',
      };
      parse2dsQrCode.mockReturnValue({
        type: QR_CODE_TYPE_SEARCH,
        link: '/search?Food',
        data,
      });
      handleSearch.mockResolvedValue(true);

      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(handleSearch(data.searchPhrase));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });

    it('should trigger "no result" handling if the search would not find any products', async () => {
      const data = {
        searchPhrase: 'FoodWithExtra',
      };
      parse2dsQrCode.mockReturnValue({
        type: QR_CODE_TYPE_SEARCH,
        link: '/search?FoodWithExtra',
        data,
      });
      handleSearch.mockResolvedValue(false);

      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should navigate to add coupon page', () => {
      parse2dsQrCode.mockReturnValue({ type: QR_CODE_TYPE_COUPON, link: '/add_coupon/code' });
      handleQrCode({ scope, format, payload })(dispatch);
      expect(dispatch).toHaveBeenCalledWith(historyReplace({
        pathname: '/add_coupon/code',
      }));
      expect(dispatch).toHaveBeenCalledWith(historyPop());
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });
  });

  describe('PDP handling', () => {
    beforeEach(() => {
      parse2dsQrCode.mockReturnValue({ type: QR_CODE_TYPE_PRODUCT, link: '/item/SG1', data: { productId: 'SG1' } });
    });

    it('fetch product and getState is called with productId', async () => {
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(fetchProductsById(['SG1']));
      expect(getState).toHaveBeenCalledTimes(1);
    });

    it('should trigger "no result" handling when the product is not found', async () => {
      getProductById.mockReturnValue(null);
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should navigate to PDP when product exists', async () => {
      getProductById.mockReturnValue(true);
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(historyReplace({
        pathname: '/item/SG1',
      }));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });
  });

  describe('PLP handling', () => {
    beforeEach(() => {
      parse2dsQrCode.mockReturnValue({ type: QR_CODE_TYPE_CATEGORY, link: '/category/SG2', data: { categoryId: 'SG2' } });
    });

    it('fetch category and getState is called with categoryId', async () => {
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(fetchCategory('SG2'));
      expect(getState).toHaveBeenCalledTimes(1);
    });

    it('should trigger "no result" handling when the category is not found', async () => {
      getCategory.mockReturnValue(null);
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should navigate to PLP when category exists', async () => {
      getCategory.mockReturnValue(true);
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(historyReplace({
        pathname: '/category/SG2',
      }));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });
  });

  describe('CMS handling', () => {
    beforeEach(() => {
      parse2dsQrCode.mockReturnValue({ type: QR_CODE_TYPE_PAGE, link: '/page/SG3', data: { pageId: 'SG3' } });
    });

    it('fetch page and getState is called with pageId', async () => {
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(fetchPageConfig('SG3'));
      expect(getState).toHaveBeenCalledTimes(1);
    });

    it('should trigger "no result" handling when no page not found', async () => {
      makeGetUnifiedCMSPageData.mockReturnValue(() => null);
      const event = { scope, format, payload };
      await handleQrCode(event)(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should navigate to CMS when page exists', async () => {
      makeGetUnifiedCMSPageData.mockReturnValue(() => true);
      await handleQrCode({ scope, format, payload })(dispatch, getState);
      expect(dispatch).toHaveBeenCalledWith(historyReplace({
        pathname: '/page/SG3',
      }));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, payload));
    });
  });

  describe('External link handling', () => {
    beforeEach(() => {
      parse2dsQrCode.mockReturnValue(null);
    });

    it('should open the normalized link of an allowed https url', async () => {
      const externalLink = 'https://Shopgate.com';
      const normalizedLink = 'https://shopgate.com/';
      getAllowedQrCodeLink.mockReturnValue(normalizedLink);
      await handleQrCode({ scope, format, payload: externalLink })(dispatch, getState);
      expect(getAllowedQrCodeLink).toHaveBeenCalledWith(externalLink);
      expect(dispatch).toHaveBeenCalledWith(historyPush({
        pathname: normalizedLink,
      }));
      expect(dispatch).toHaveBeenCalledWith(successHandleScanner(scope, format, externalLink));
      expect(dispatch).toHaveBeenCalledWith(historyPop());
    });

    it('should trigger "no result" handling when the domain of the https url is not allowed', async () => {
      getAllowedQrCodeLink.mockReturnValue(null);
      const externalLink = 'https://evil.com';
      const event = { scope, format, payload: externalLink };
      await handleQrCode(event)(dispatch, getState);
      expect(getAllowedQrCodeLink).toHaveBeenCalledWith(externalLink);
      expect(historyPush).not.toHaveBeenCalled();
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });

    it('should trigger "no result" handling when with http url', async () => {
      getAllowedQrCodeLink.mockReturnValue(null);
      const externalLink = 'http://shopgate.com';
      const event = { scope, format, payload: externalLink };
      await handleQrCode(event)(dispatch, getState);
      expect(historyPush).not.toHaveBeenCalled();
      expect(dispatch).toHaveBeenCalledWith(handleNoResults(event, 'scanner.noResult.qrCode'));
    });
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
