import { componentsConfig } from '@shopgate/pwa-common/helpers/config';
import type { RecentlyViewedProductsArea } from '../types';

const EXTENSION_ID = '@shopgate/recently-viewed-products';
const EXTENSION_STORAGE_KEY = `${EXTENSION_ID}@2.0.0/productList`;
const { portals } = componentsConfig as unknown as { portals: Record<string, unknown> };
const EXTENSION_AREAS: RecentlyViewedProductsArea[] = ['cart', 'product'];

export const EXTENSION_RECEIVE_ACTION = 'RESPONSE_RECENTLY_VIEWED_PRODUCTS';

/**
 * Reads the products that the extension "@shopgate/recently-viewed-products" stored on the device.
 * @returns What the extension stored, usually the product ids, last viewed first.
 */
export const readExtensionProductIds = (): unknown => {
  try {
    return JSON.parse(window.localStorage.getItem(EXTENSION_STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
};

/**
 * Checks whether the extension "@shopgate/recently-viewed-products" shows the products of an area.
 * @param area The area.
 * @returns Whether the shop has the extension and the extension covers the area.
 */
export const isShownByExtension = (area: RecentlyViewedProductsArea): boolean => (
  EXTENSION_AREAS.includes(area)
  && Object.keys(portals).some(key => key.startsWith(`${EXTENSION_ID}/`))
);
