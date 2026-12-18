import { useMemo } from 'react';
import { i18n } from '@shopgate/engage/core/helpers';
import { SurroundPortals, Typography } from '@shopgate/engage/components';
import ProductSlider from '@shopgate/engage/product/components/ProductSlider';
import { useSlidesPerView } from '@shopgate/engage/product/components/ProductSlider/hooks';
import ProductCardPlaceholder from '@shopgate/engage/product/components/ProductCard/ProductCardPlaceholder';
import { makeStyles } from '@shopgate/engage/styles';
import { RECENTLY_VIEWED_PRODUCTS_PORTALS } from '../../constants';
import { useRecentlyViewedProductsOfArea } from '../../hooks';
import type { RecentlyViewedProductsArea } from '../../types';

const useStyles = makeStyles()(theme => ({
  root: {
    flexShrink: 0,
    width: '100%',
    paddingTop: theme.spacing(1),
    textAlign: 'left',
  },
  headline: {
    padding: theme.spacing(1, 2),
  },
}));

export interface RecentlyViewedProductsProps {
  /** The place of the app, which decides about the setting and the portals. */
  area: RecentlyViewedProductsArea;
  /**
   * A product to leave out.
   * @default The product of the route.
   */
  excludedProductId?: string | null;
}

/**
 * Shows the products that were viewed last on this device in a slider with a headline.
 * @param props The component props.
 * @param props.area The place of the app.
 * @param props.excludedProductId A product to leave out.
 * @returns The slider, or only its portals when there is nothing to show.
 */
const RecentlyViewedProducts = ({
  area,
  excludedProductId = null,
}: RecentlyViewedProductsProps) => {
  const { classes, cx } = useStyles();
  const {
    products, isLoading, isVisible,
  } = useRecentlyViewedProductsOfArea(area, excludedProductId);
  const placeholderCount = Math.ceil(useSlidesPerView());
  const productIds = useMemo(() => (isLoading
    ? Array.from({ length: placeholderCount }, (_, index) => `placeholder-${index}`)
    : products.map(({ id }) => id)), [isLoading, placeholderCount, products]);

  return (
    <SurroundPortals
      portalName={RECENTLY_VIEWED_PRODUCTS_PORTALS[area]}
      portalProps={{ productIds: isLoading ? [] : productIds }}
    >
      {isVisible && (
        <section
          aria-label={i18n.text('product.recently_viewed')}
          className={cx(classes.root, 'engage__recently-viewed-products')}
          data-area={area}
        >
          <Typography
            variant={area === 'product' ? 'h5' : 'h3'}
            component="h2"
            className={cx(classes.headline, 'engage__recently-viewed-products__headline')}
          >
            {i18n.text('product.recently_viewed')}
          </Typography>
          <ProductSlider
            key={isLoading ? 'placeholders' : 'products'}
            productIds={productIds}
            scope="recentlyViewed"
            {...isLoading && { item: ProductCardPlaceholder }}
          />
        </section>
      )}
    </SurroundPortals>
  );
};

export default RecentlyViewedProducts;
