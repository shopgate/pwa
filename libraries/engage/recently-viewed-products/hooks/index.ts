import { useEffect, useMemo, useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useAppDispatch, useRoute } from '@shopgate/engage/core/hooks';
import { hex2bin } from '@shopgate/engage/core/helpers';
import { getBaseProductId } from '@shopgate/engage/product/selectors/product';
import { getShowRecentlyViewedProducts } from '@shopgate/engage/settings/selectors/appSettings';
import { fetchRecentlyViewedProducts } from '../actions';
import { isShownByExtension } from '../helpers/extension';
import { getRecentlyViewedProductIds, getRecentlyViewedProducts } from '../selectors';
import type { RecentlyViewedProductsArea } from '../types';

export interface UseRecentlyViewedProductsOptions {
  /** A product to leave out, e.g. the one that is open. */
  excludedProductId?: string | null;
  /**
   * Whether the products are needed.
   * @default true
   */
  enabled?: boolean;
}

/**
 * Loads the recently viewed products.
 * @param options The options.
 * @param options.excludedProductId A product to leave out.
 * @param options.enabled Whether the products are needed.
 * @returns The ids of the viewed products, the available products, last viewed first, and whether
 * the first ones are on their way.
 */
export const useRecentlyViewedProducts = ({
  excludedProductId = null,
  enabled = true,
}: UseRecentlyViewedProductsOptions = {}) => {
  const dispatch = useAppDispatch();
  const allProductIds = useSelector(getRecentlyViewedProductIds);
  const allProducts = useSelector(getRecentlyViewedProducts, shallowEqual);
  const [isFetched, setIsFetched] = useState(false);

  const productIds = useMemo(
    () => (enabled ? allProductIds.filter(id => id !== excludedProductId) : []),
    [allProductIds, enabled, excludedProductId]
  );
  const products = useMemo(
    () => (enabled ? allProducts.filter(({ id }) => id !== excludedProductId) : []),
    [allProducts, enabled, excludedProductId]
  );

  useEffect(() => {
    if (!productIds.length) {
      return undefined;
    }

    let isActive = true;

    dispatch(fetchRecentlyViewedProducts(productIds)).then(() => {
      if (isActive) {
        setIsFetched(true);
      }
    });

    return () => {
      isActive = false;
    };
  }, [dispatch, productIds]);

  return {
    productIds,
    products,
    isLoading: productIds.length > 0 && !products.length && !isFetched,
  };
};

/**
 * Loads the recently viewed products for a place of the app. There are none when the merchant
 * switched them off there or the extension "@shopgate/recently-viewed-products" shows them.
 * @param area The place of the app.
 * @param excludedProductId A product to leave out. By default the one of the route.
 * @returns The products, whether the first ones are on their way, and whether the slider shows.
 */
export const useRecentlyViewedProductsOfArea = (
  area: RecentlyViewedProductsArea,
  excludedProductId: string | null = null
) => {
  const isSwitchedOn = useSelector(getShowRecentlyViewedProducts)[area];
  const routeParam = useRoute()?.params?.productId;
  const routeProductId = routeParam ? hex2bin(routeParam) as string : null;
  const routeBaseProductId = useSelector(state => (
    getBaseProductId(state, { productId: routeProductId })
  ));
  const { products, isLoading } = useRecentlyViewedProducts({
    excludedProductId: excludedProductId ?? routeBaseProductId ?? routeProductId,
    enabled: isSwitchedOn && !isShownByExtension(area),
  });

  return {
    products,
    isLoading,
    isVisible: isLoading || products.length > 0,
  };
};
