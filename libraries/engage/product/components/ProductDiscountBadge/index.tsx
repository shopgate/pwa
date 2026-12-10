import { useSelector } from 'react-redux';
import { SurroundPortals } from '@shopgate/engage/components';
import { makeStyles, responsiveMediaQuery } from '@shopgate/engage/styles';
import DiscountBadge from '@shopgate/pwa-ui-shared/DiscountBadge';
import { PRODUCT_DISCOUNT } from '@shopgate/pwa-common-commerce/product/constants/Portals';
import { getProductDiscount } from '@shopgate/pwa-common-commerce/product/selectors/product';
import { getShowDiscountBadgeOnProductPage } from '@shopgate/engage/settings/selectors/appSettings';
import ProductBadges from '../ProductBadges';

export interface ProductDiscountBadgeProps {
  productId: string;
}

const useStyles = makeStyles()(theme => ({
  portal: {
    top: 12,
    [responsiveMediaQuery('>xs', { webOnly: true })]: {
      top: 25,
      left: 25,
    },
  },
  container: {
    minWidth: 65,
    zIndex: 10,
    [responsiveMediaQuery('>xs', { webOnly: true })]: {
      minWidth: 50,
    },
  },
  badge: {
    fontSize: theme.typography.h4.fontSize,
    [responsiveMediaQuery('>xs', { webOnly: true })]: {
      fontSize: theme.typography.body2.fontSize,
    },
  },
}));

/**
 * Renders the discount badge of the product page.
 * @returns The rendered component.
 */
const ProductDiscountBadge = ({ productId }: ProductDiscountBadgeProps) => {
  const { classes, cx } = useStyles();
  const discount: number | null = useSelector((state: object) => (
    getProductDiscount(state, { productId })
  ));
  const showBadge = useSelector(getShowDiscountBadgeOnProductPage);

  return (
    <ProductBadges
      className={classes.portal}
      location="productDiscountBadge"
      productId={productId}
    >
      { showBadge && discount ? (
        <div className={cx(classes.container, 'theme__product__product-discount')}>
          <SurroundPortals
            portalName={PRODUCT_DISCOUNT}
            portalProps={{
              productId,
              discount,
            }}
          >
            <DiscountBadge className={classes.badge} text={`-${discount}%`} />
          </SurroundPortals>
        </div>
      ) : null}
    </ProductBadges>
  );
};

export default ProductDiscountBadge;
