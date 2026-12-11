import { INDEX_PATH } from '@shopgate/engage/core/constants';
import {
  LOGIN_PATH, CHECKOUT_PATH, REGISTER_PATH, PAGE_PATTERN,
} from '@shopgate/pwa-common/constants/RoutePaths';
import { ITEM_PATTERN, ITEM_GALLERY_PATTERN } from '@shopgate/engage/product/constants';
import {
  CATEGORY_FILTER_PATTERN,
  CATEGORY_ALL_FILTER_PATTERN,
  CATEGORY_PATTERN,
  CATEGORY_ALL_PATTERN,
  ROOT_CATEGORY_PATTERN,
} from '@shopgate/engage/category/constants';
import { SEARCH_FILTER_PATTERN, SEARCH_PATTERN } from '@shopgate/engage/search/constants';
import { FAVORITES_PATH } from '@shopgate/engage/favorites';
import { SCANNER_PATH } from '@shopgate/engage/scanner/constants';
import { checkoutRoutes } from '@shopgate/engage/checkout';
import { FORGOT_PASSWORD_PATTERN } from '@shopgate/engage/login';

export const OVERLAY_PAGE_TYPES = {
  [INDEX_PATH]: 'home',
  [ITEM_PATTERN]: 'product',
} as const;

export const ACTION_BUTTONS_HIDDEN_PATTERNS = [
  ITEM_GALLERY_PATTERN,
  CATEGORY_FILTER_PATTERN,
  CATEGORY_ALL_FILTER_PATTERN,
  SEARCH_FILTER_PATTERN,
  LOGIN_PATH,
  CHECKOUT_PATH,
  SCANNER_PATH,
  REGISTER_PATH,
  FORGOT_PASSWORD_PATTERN,
  ...checkoutRoutes,
];

export const APP_BAR_BUTTON_SIZE = 44;
export const FLOATING_BUTTON_INSET = 4;
export const FLOATING_BUTTON_SIZE = APP_BAR_BUTTON_SIZE - (2 * FLOATING_BUTTON_INSET);
export const SEARCH_BAR_HEIGHT_VAR = '--sg-search-bar-height';
export const SEARCH_BAR_OFFSET_VAR = '--sg-search-bar-offset';
export const SEARCH_BAR_FLOATING_HEIGHT_VAR = '--sg-search-bar-floating-height';
export const BELOW_FLOATING_HEADER = `calc(var(--app-bar-height, 0px) + var(${SEARCH_BAR_FLOATING_HEIGHT_VAR}, 0px) + ${FLOATING_BUTTON_INSET}px)`;

export const SEARCH_BAR_PAGE_TYPES = {
  [INDEX_PATH]: 'home',
  [ROOT_CATEGORY_PATTERN]: 'category',
  [CATEGORY_PATTERN]: 'category',
  [CATEGORY_ALL_PATTERN]: 'category',
  [SEARCH_PATTERN]: 'search',
  [ITEM_PATTERN]: 'product',
  [PAGE_PATTERN]: 'page',
  [FAVORITES_PATH]: 'favorites',
};

export const HEADLINE_HIDDEN_PATTERNS = [ITEM_GALLERY_PATTERN];
