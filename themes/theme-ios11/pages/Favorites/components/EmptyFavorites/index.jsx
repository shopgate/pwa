import React, { forwardRef, useMemo } from 'react';
import { I18n } from '@shopgate/engage/components';
import SurroundPortals from '@shopgate/pwa-common/components/SurroundPortals';
import { FAVORITES_EMPTY } from '@shopgate/pwa-common-commerce/favorites/constants/Portals';
import { themeConfig } from '@shopgate/pwa-common/helpers/config';
import { svgToDataUrl } from '@shopgate/engage/core/helpers';
import {
  RecentlyViewedProducts,
  useRecentlyViewedProductsOfArea,
} from '@shopgate/engage/recently-viewed-products';
import { makeStyles } from '@shopgate/engage/styles';
import Icon from './components/Icon';

const { svgImages = {} } = themeConfig || {};
const { emptyFavorites = '' } = svgImages || {};

const useStyles = makeStyles()(theme => ({
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
  },
  container: {
    flexGrow: 1,
    padding: theme.spacing(2),
    paddingBottom: 24,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    display: 'flex',
    flexGrow: 1,
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  title: {
    paddingTop: 36,
    textAlign: 'center',
  },
  compactContainer: {
    flexGrow: 0,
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
    '& .empty-favorites__image > svg, & .empty-favorites__image > img': {
      width: 148,
    },
  },
  compactTitle: {
    paddingTop: theme.spacing(2),
  },
}));

/**
 * The Empty Favorites component
 * @return {JSX.Element}
 */
const EmptyFavorites = forwardRef((_props, ref) => {
  const { classes, cx } = useStyles();
  const imageSRC = useMemo(() => svgToDataUrl(emptyFavorites), []);
  const { isVisible: isCompact } = useRecentlyViewedProductsOfArea('favorites');

  return (
    <div ref={ref} className={classes.wrapper}>
      <div className={cx(classes.container, isCompact && classes.compactContainer)}>
        <SurroundPortals portalName={FAVORITES_EMPTY}>
          <div
            className={cx(classes.iconContainer, 'empty-favorites__image')}
            data-test-id="emptyFavComponent"
          >
            {emptyFavorites
              ? <img src={imageSRC} alt="" />
              : <Icon />}
            <I18n.Text
              string="favorites.empty"
              className={cx(classes.title, isCompact && classes.compactTitle)}
            />
          </div>
        </SurroundPortals>
      </div>
      <RecentlyViewedProducts area="favorites" />
    </div>
  );
});

export default EmptyFavorites;
