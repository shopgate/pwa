import React, { memo } from 'react';
import PropTypes from 'prop-types';
import { FavoritesButton, SurroundPortals } from '@shopgate/engage/components';
import {
  PRODUCT_CTAS,
  PRODUCT_CTAS_FAVORITES,
  PRODUCT_CTAS_SHARE,
} from '@shopgate/engage/product/constants';
import { ProductShareButton } from '@shopgate/engage/product/components';
import { useProductGallerySettings, useStickyValue } from '@shopgate/engage/product/hooks';
import { useSelector } from 'react-redux';
import { makeStyles } from '@shopgate/engage/styles';
import {
  getAppBarSettings,
  getProductActionButtons,
} from '@shopgate/engage/settings/selectors/appSettings';
import { BELOW_FLOATING_HEADER, FLOATING_BUTTON_SIZE } from 'Components/AppBar/constants';
import { getMediaColumnHeight } from '../../../Layout';
import connect from './connector';

const BULLETS_BELOW_OFFSET = 28;
const FRACTION_BELOW_OFFSET = 32;
const BUTTON_SIZE = 40;

/**
 * Builds the bottom offset that centers the buttons on the add to cart bar beside the media.
 * @param {Object} theme The theme.
 * @param {boolean} headerFloats Whether the product page shows the floating header.
 * @returns {string} A CSS max() expression.
 */
const getBottomBesideBar = (theme, headerFloats) => {
  const buttonSize = headerFloats ? FLOATING_BUTTON_SIZE : BUTTON_SIZE;
  const fromScreen = `max(${theme.layout.safeArea.bottom}, calc(var(--footer-bar-center, 0px) - ${buttonSize / 2}px))`;
  const mediaBottom = `calc(${getMediaColumnHeight(headerFloats)} - 100% - ${theme.components.productMedia.margin} + var(--tabbar-height, 0px))`;
  return `max(${theme.spacing(2)}px, calc(${fromScreen} - ${mediaBottom}))`;
};

const useStyles = makeStyles()((theme, { headerFloats }) => ({
  buttons: {
    position: 'absolute',
    right: theme.spacing(2),
    zIndex: 2,
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    [theme.vars.components.iconButton.boxShadow]: theme.components.actionButton.boxShadow,
    gap: theme.spacing(1),
    '& .ui-shared__favorites-button, & .engage__product-share-button': {
      '--icon-button-background': theme.components.actionButton.background,
      '--icon-button-color': theme.components.actionButton.color,
    },
    '&[data-direction="vertical"]': {
      flexDirection: 'column',
    },
    '&[data-position="topRight"]': {
      top: theme.spacing(2),
    },
    '&[data-position="bottomRight"]': {
      bottom: theme.spacing(2),
    },
    '&[data-position="bottomRight"][data-bullets-below]': {
      bottom: theme.spacing(2) + BULLETS_BELOW_OFFSET,
    },
    '&[data-position="bottomRight"][data-fraction-below]': {
      bottom: theme.spacing(2) + FRACTION_BELOW_OFFSET,
    },
    [theme.breakpoints.up('md')]: {
      '&[data-position="bottomRight"], &[data-position="bottomRight"][data-bullets-below], &[data-position="bottomRight"][data-fraction-below]': {
        bottom: getBottomBesideBar(theme, headerFloats),
      },
    },
    '&[data-floating-header][data-position="topRight"]': {
      top: BELOW_FLOATING_HEADER,
    },
    '&[data-floating-header] > button, &[data-floating-header] > * > button': {
      width: FLOATING_BUTTON_SIZE,
      height: FLOATING_BUTTON_SIZE,
      minWidth: FLOATING_BUTTON_SIZE,
      minHeight: FLOATING_BUTTON_SIZE,
    },
  },
  favButton: {
    zIndex: 1,
  },
}));

/**
 * Renders CTA buttons for product page (add to cart + toggle favorites).
 * @param {Object} props Props.
 * @returns {JSX}
 */
const CTAButtons = ({
  isFavorite, productId, isProductActive, hasImageGallery,
}) => {
  const { position, direction } = useSelector(getProductActionButtons);
  const { variant: headerVariant, floating: floatingHeader } = useSelector(getAppBarSettings);
  const headerFloats = headerVariant === 'floating' && floatingHeader.product;
  const { classes, cx } = useStyles({ headerFloats });
  const hasGallery = useStickyValue(hasImageGallery, hasImageGallery === null);
  const { pagination } = useProductGallerySettings();
  const bulletsBelow = pagination === 'bulletsBelow' && !!hasGallery;
  const fractionBelow = pagination === 'fractionBelow' && !!hasGallery;

  const favoritesFirst = position === 'topRight' && direction === 'vertical';
  const favorites = (
    <SurroundPortals portalName={PRODUCT_CTAS_FAVORITES}>
      {isProductActive && (
        <FavoritesButton
          className={classes.favButton}
          size="medium"
          active={isFavorite}
          productId={productId}
        />
      )}
    </SurroundPortals>
  );

  return (
    <SurroundPortals portalName={PRODUCT_CTAS}>
      <div
        className={cx(classes.buttons, 'theme__product__header__cta-buttons')}
        data-position={position}
        data-direction={direction}
        data-bullets-below={bulletsBelow ? true : undefined}
        data-fraction-below={fractionBelow ? true : undefined}
        data-floating-header={headerFloats ? true : undefined}
      >
        {favoritesFirst && favorites}
        <SurroundPortals portalName={PRODUCT_CTAS_SHARE}>
          {isProductActive && <ProductShareButton productId={productId} />}
        </SurroundPortals>
        {!favoritesFirst && favorites}
      </div>
    </SurroundPortals>
  );
};

CTAButtons.propTypes = {
  isFavorite: PropTypes.bool.isRequired,
  hasImageGallery: PropTypes.bool,
  isProductActive: PropTypes.bool,
  productId: PropTypes.string,
};

CTAButtons.defaultProps = {
  isProductActive: true,
  productId: null,
  hasImageGallery: null,
};

export default connect(memo(CTAButtons));
