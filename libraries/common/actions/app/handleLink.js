import { logger } from '@shopgate/pwa-core/helpers';
import {
  DEEPLINK_CART_ADD_COUPON_PATTERN,
  DEEPLINK_CART_ADD_PRODUCT_PATTERN,
} from '@shopgate/pwa-common-commerce/cart/constants';
import fetchProduct from '@shopgate/pwa-common-commerce/product/actions/fetchProduct';
import { sanitizeLink } from '../../helpers/router';
import { historyPush, historyReset } from '../router';
import {
  INDEX_PATH_DEEPLINK,
  INDEX_PATH,
} from '../../constants/RoutePaths';

/**
 * Decodes the coupon code of a link. Slashes and question marks stay encoded.
 * @param {string} pathname The pathname of the link.
 * @returns {string}
 */
const decodeCouponCode = pathname => pathname.replace(/(?:%[\da-f]{2})+/gi, (match) => {
  try {
    return decodeURIComponent(match).replace(/[/?]/g, encodeURIComponent);
  } catch (e) {
    return match;
  }
});

/**
 * @param {Object} payload The link payload.
 * @param {boolean} allowExternalLinks Wether the function should open external links or should try
 * to convert them to internal links
 * @return {Function}
 */
export default function handleLink(payload, allowExternalLinks = false) {
  return async (dispatch) => {
    let { link } = payload;

    if (!link) {
      return;
    }

    // Cast to string and remove potentially malicious content from the external link
    link = sanitizeLink(String(link));

    if (!link) {
      return;
    }

    let pathname;
    if (link.startsWith('http')) {
      // Link is common URL schema.
      if (allowExternalLinks) {
        dispatch(historyPush({
          pathname: link,
        }));
        return;
      }

      try {
        ({ pathname } = new URL(link));
      } catch (linkParseError) {
        // The error is sent to Sentry. Query string, hash and credentials in front of the host can
        // contain secrets, so they are left out, and so is the error of the browser, which can
        // contain the whole link.
        const loggedLink = link.split(/[?#]/)[0].replace(/^([^/]*\/\/)[^/@]*@/, '$1');
        logger.error(new Error(`Could not parse link ${loggedLink}`));
      }
    } else {
      // Remove the deeplink protocol from the link.
      pathname = link.replace(/^(.*:)(\/\/)?/, '/');

      if (!pathname.startsWith('/')) {
        // Take care that pathname starts with a slash. Otherwise routing can break
        pathname = `/${pathname}`;
      }
    }

    if (!pathname || pathname === INDEX_PATH || pathname.startsWith(INDEX_PATH_DEEPLINK)) {
      /**
       * Special treatment for the index page. To avoid multiple index pages within the history,
       * the parsed link helper will only emit the openLink events for the link to inform the
       * streams, but not open a real page. Additionally the history is reset.
       */
      dispatch(historyReset());
      return;
    }

    if (pathname.includes(DEEPLINK_CART_ADD_PRODUCT_PATTERN.split('/')[1])) {
      const [, , productId] = pathname.split('/');
      await dispatch(fetchProduct(decodeURIComponent(productId)));
    }

    if (pathname.includes(DEEPLINK_CART_ADD_COUPON_PATTERN.split('/')[1])) {
      pathname = decodeCouponCode(pathname);
    }

    dispatch(historyPush({
      pathname,
    }));
  };
}
