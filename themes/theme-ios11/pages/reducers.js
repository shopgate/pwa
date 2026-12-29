import { combineReducers } from 'redux';
import {
  persistedReducers,
  configuration,
  RESET_APP_REDUCERS,
} from '@shopgate/engage/core';
import { isPageAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import backInStock from '@shopgate/engage/back-in-stock/reducers';
import checkout from '@shopgate/engage/checkout/reducers';
import client from '@shopgate/pwa-common/reducers/client';
import url from '@shopgate/pwa-common/reducers/url';
import user from '@shopgate/pwa-common/reducers/user';
import page from '@shopgate/pwa-common/reducers/page';
import { pageV2 } from '@shopgate/engage/page/reducers';
import router from '@shopgate/pwa-common/reducers/router';
import menu from '@shopgate/pwa-common/reducers/menu';
import modal from '@shopgate/pwa-common/reducers/modal';
import cart from '@shopgate/pwa-common-commerce/cart/reducers';
import pushOptIn from '@shopgate/engage/push-opt-in/reducers';
import category from '@shopgate/pwa-common-commerce/category/reducers';
import favorites from '@shopgate/pwa-common-commerce/favorites/reducers';
import filter from '@shopgate/pwa-common-commerce/filter/reducers';
import product from '@shopgate/pwa-common-commerce/product/reducers';
import { settings } from '@shopgate/engage/settings/reducers';
import app from '@shopgate/engage/core/reducers/app';
import locations from '@shopgate/engage/locations/reducers';
import orders from '@shopgate/engage/orders/reducers';
import a11y from '@shopgate/engage/a11y/reducers';
import search from '@shopgate/pwa-common-commerce/search/reducers';
import reviews from '@shopgate/pwa-common-commerce/reviews/reducers';
import ownReviewVotes from '@shopgate/pwa-common-commerce/reviews/reducers/ownReviewVotes';
import recentlyViewedProducts from '@shopgate/engage/recently-viewed-products/reducers';
import freeShippingBar from '@shopgate/engage/cart/freeShippingBar/reducer';
import account from '@shopgate/engage/account/reducers';
import extensions from 'Extensions/reducers';
import tabBar from 'Components/TabBar/reducer';
import appRating from '@shopgate/engage/app-rating/reducers';
import tracking from '@shopgate/engage/tracking/reducers';
import development from '@shopgate/engage/development/reducers';

persistedReducers.set([
  'cart.data',
  'client.info',
  'page',
  // Preview page data should not persist
  ...isPageAdminPreviewActive() ? [] : ['pageV2'],
  'locations.storage',
  'locations.userFormInput',
  'locations.userSearch',
  'url',
  'user',
  'appRating',
  'pushOptIn.optInTrigger',
  'tracking.cookieSettings',
  'development.settings',
  'ownReviewVotes',
  'recentlyViewedProducts',
  'freeShippingBar',
]);

configuration.set(RESET_APP_REDUCERS, [
  'cart',
  'category',
  'product',
  'favorites',
  'filter',
  'reviews',
  'search',
]);

const reducers = combineReducers({
  account,
  router,
  cart,
  category,
  backInStock,
  checkout,
  client,
  app,
  a11y,
  ...extensions && { extensions: combineReducers(extensions) },
  favorites,
  filter,
  menu,
  modal,
  page,
  pageV2,
  product,
  locations,
  orders,
  settings,
  reviews,
  ownReviewVotes,
  recentlyViewedProducts,
  freeShippingBar,
  search,
  ui: combineReducers({
    tabBar,
  }),
  url,
  user,
  appRating,
  pushOptIn,
  tracking,
  development,
});

export default reducers;
