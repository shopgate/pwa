import React, { forwardRef, useMemo } from 'react';
import { I18n } from '@shopgate/engage/components';
import Portal from '@shopgate/pwa-common/components/Portal';
import * as portals from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import { themeConfig } from '@shopgate/engage';
import { svgToDataUrl } from '@shopgate/engage/core/helpers';
import {
  RecentlyViewedProducts,
  useRecentlyViewedProductsOfArea,
} from '@shopgate/engage/recently-viewed-products';
import { makeStyles } from '@shopgate/engage/styles';
import Icon from './components/Icon';

const { svgImages = {} } = themeConfig || {};
const { emptyCart = '' } = svgImages || {};

const useStyles = makeStyles()(theme => ({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'center',
    height: '100%',
  },
  container: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    flexGrow: '1',
    flexShrink: '0',
  },
  icon: {
    width: 216,
  },
  title: {
    textAlign: 'center',
    paddingTop: 36,
  },
  compactContainer: {
    flexGrow: 0,
    padding: theme.spacing(2),
    paddingTop: '6vh',
    paddingBottom: `calc(6vh - ${theme.spacing(2)}px)`,
    '@media (orientation: portrait)': {
      paddingTop: '8vh',
      paddingBottom: '5vh',
    },
    [`${theme.breakpoints.up('md')} and (orientation: portrait)`]: {
      paddingTop: '15vh',
      paddingBottom: '10vh',
    },
  },
  compactIcon: {
    width: 148,
  },
  compactTitle: {
    paddingTop: theme.spacing(2),
  },
}));

/**
 * The Cart Empty component.
 * @return {JSX.Element}
 */
const Empty = forwardRef((_props, ref) => {
  const { classes, cx } = useStyles();
  const imageSRC = useMemo(() => svgToDataUrl(emptyCart), []);
  const { isVisible: isCompact } = useRecentlyViewedProductsOfArea('cart');

  return (
    <div ref={ref} className={classes.wrapper}>
      <Portal name={portals.CART_EMPTY_BEFORE} />
      <Portal name={portals.CART_EMPTY}>
        <div className={cx(classes.container, isCompact && classes.compactContainer)}>
          <div className={cx(classes.icon, isCompact && classes.compactIcon, 'empty-cart__image')}>
            {emptyCart ? <img src={imageSRC} alt="" /> : <Icon />}
          </div>
          <div
            className={cx(classes.title, isCompact && classes.compactTitle)}
            data-test-id="emptyCartPlaceHolderString"
          >
            <I18n.Text string="cart.empty" />
          </div>
        </div>
      </Portal>
      <RecentlyViewedProducts area="cart" />
      <Portal name={portals.CART_EMPTY_AFTER} />
    </div>
  );
});

export default Empty;
