import { CATEGORY_PATH } from '@shopgate/pwa-common-commerce/category/constants';
import { SEARCH_PATH } from '@shopgate/pwa-common-commerce/search/constants';
import { ITEM_PATH } from '@shopgate/pwa-common-commerce/product/constants';
import { BROWSE_PATH } from 'Pages/Browse/constants';
import { TAB_BROWSE } from './constants';

import { getMockedState } from './mock';

import {
  getActiveTab,
  isTabBarEnabled,
  isTabBarVisible,
} from './selectors';

jest.mock('@shopgate/pwa-common/helpers/config', () => ({
  themeConfig: {
    colors: {},
  },
}));

/**
 * Creates a mocked router state for the selectors.
 * @param {string} pathname The pathname for the current route.
 * @returns {Object}
 */
const getMockedRouterState = pathname => ({
  router: {
    currentRoute: {
      pathname,
    },
  },
});

describe('TabBar selectors', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  describe('getActiveTab()', () => {
    it('should return TAB_BROWSE', () => {
      const paths = [
        BROWSE_PATH,
        SEARCH_PATH,
        CATEGORY_PATH,
        `${ITEM_PATH}/123`,
        `${ITEM_PATH}/123/reviews`,
      ];

      paths.forEach((pathname) => {
        const result = getActiveTab(getMockedRouterState(pathname));
        expect(result).toEqual(TAB_BROWSE);
      });
    });
  });

  describe('isTabBarEnabled()', () => {
    it('should return true', () => {
      const state = getMockedState(true);
      const result = isTabBarEnabled(state);
      expect(result).toBe(true);
    });

    it('should return false', () => {
      const state = getMockedState(false);
      const result = isTabBarEnabled(state);
      expect(result).toBe(false);
    });
  });

  describe('isTabBarVisible()', () => {
    it('should return true when when the tabbar is enabled and visible', () => {
      const state = getMockedState(true, true);
      const result = isTabBarVisible(state);
      expect(result).toBe(true);
    });

    it('should return false when when the tabbar is not enabled and visible', () => {
      const state = getMockedState(false, true);
      const result = isTabBarVisible(state);
      expect(result).toBe(false);
    });

    it('should return false when when the tabbar is not enabled and not visible', () => {
      const state = getMockedState(false, false);
      const result = isTabBarVisible(state);
      expect(result).toBe(false);
    });

    it('should return false when the tabbar is enabled but not visible', () => {
      const state = getMockedState(true, false);
      const result = isTabBarVisible(state);
      expect(result).toBe(false);
    });
  });
});
