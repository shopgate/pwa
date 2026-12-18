import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { makeStyles, useMediaQuery } from '@shopgate/engage/styles';
import { isBeta } from '@shopgate/engage/core';
import { SurroundPortals } from '@shopgate/engage/components';
import {
  PORTAL_PRODUCT_MEDIA_SECTION,
  PORTAL_PRODUCT_IMAGE_SLIDER,
} from '@shopgate/engage/components/constants';
import {
  ProductDiscountBadge,
} from '@shopgate/engage/product/components';
import {
  ProductListTypeProvider,
  ProductListEntryProvider,
} from '@shopgate/engage/product/providers';
import { ProductContext } from '@shopgate/engage/product/contexts';
import { useProductGallerySettings } from '@shopgate/engage/product/hooks';
import {
  getAppBarSettings,
  getProductActionButtons,
} from '@shopgate/engage/settings/selectors/appSettings';
import { BELOW_FLOATING_HEADER } from 'Components/AppBar/constants';
import ProductImageSlider from './components/ProductImageSlider';
import ProductMediaSlider from './components/ProductMediaSlider';
import CTAButtons from '../Header/components/CTAButtons';
import { getMediaColumnHeight } from '../Layout';

const SWIPER_FRACTION_MARGIN = 4;

const useStyles = makeStyles()((theme, { headerFloats }) => {
  const { margin, borderRadius } = theme.components.productMedia;
  const fractionOffset = theme.spacing(2) - SWIPER_FRACTION_MARGIN;
  const rounded = {
    borderRadius,
    overflow: 'hidden',
    isolation: 'isolate',
  };

  return {
    wrapper: {
      padding: margin,
      [theme.vars.components.iconButton.boxShadow]: theme.components.actionButton.boxShadow,
      [theme.breakpoints.up('md')]: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      },
    },
    frame: {
      position: 'relative',
      [theme.breakpoints.up('md')]: {
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      },
      '--swiper-pagination-fraction-top-offset': `${fractionOffset}px`,
      '& [data-pagination="progressbar"]': {
        '--swiper-pagination-inset-left': borderRadius,
        '--swiper-pagination-inset-right': borderRadius,
      },
    },
    root: {
      position: 'relative',
      [theme.breakpoints.up('md')]: {
        minHeight: 0,
        overflowY: 'auto',
        overscrollBehaviorY: 'contain',
        WebkitOverflowScrolling: 'touch',
        isolation: 'isolate',
      },
    },
    badgeBelowHeader: {
      top: BELOW_FLOATING_HEADER,
    },
    slider: {
      '&:not(.common__swiper), & > .swiper': rounded,
      '[data-pagination$="Below"] & > .swiper': {
        borderRadius: 0,
      },
      '[data-pagination$="Below"] & .swiper-slide': rounded,
      '[data-pagination="fraction"][data-action-buttons-position="topRight"] & .swiper-pagination-fraction': {
        top: 'auto',
        bottom: fractionOffset,
      },
      '&[data-stacked]': {
        display: 'flex',
        flexDirection: 'column',
        gap: theme.spacing(1),
        borderRadius: 0,
      },
      '&[data-stacked] > *, &[data-stacked] .common__image__container': rounded,
      '&[data-stacked] .common__image': {
        maxHeight: getMediaColumnHeight(headerFloats),
      },
    },
  };
});

/**
 * The product media component.
 * @returns {JSX}
 */
const Media = ({ 'aria-hidden': ariaHidden, className }) => {
  const { pagination, thumbnails } = useProductGallerySettings();
  const [thumbnailsContainer, setThumbnailsContainer] = useState(null);
  const { position: actionButtonsPosition } = useSelector(getProductActionButtons);
  const { variant: headerVariant, floating: floatingHeader } = useSelector(getAppBarSettings);
  const headerFloats = headerVariant === 'floating' && floatingHeader.product;
  const { classes, cx } = useStyles({ headerFloats });
  const sliderClassName = cx(classes.slider, className);
  const stacked = useMediaQuery(theme => theme.breakpoints.up('md'));

  return (
    <ProductContext.Consumer>
      {({
        productId, variantId: selectedVariantId, displayVariantId: variantId, characteristics,
      }) => (
        <ProductListTypeProvider type="pdp" subType="mediaSection">
          <ProductListEntryProvider productId={variantId || productId}>
            <div className={classes.wrapper}>
              <div className={classes.frame}>
                <SurroundPortals
                  portalName={PORTAL_PRODUCT_MEDIA_SECTION}
                  portalProps={{
                    productId,
                    variantId: selectedVariantId,
                    displayVariantId: variantId,
                  }}
                >
                  <div
                    className={classes.root}
                    data-pagination={pagination}
                    data-action-buttons-position={actionButtonsPosition}
                  >
                    <ProductDiscountBadge
                      productId={productId}
                      variantId={variantId}
                      className={headerFloats ? classes.badgeBelowHeader : undefined}
                    />

                    <SurroundPortals
                      portalName={PORTAL_PRODUCT_IMAGE_SLIDER}
                      portalProps={{
                        productId,
                        variantId: selectedVariantId,
                        displayVariantId: variantId,
                      }}
                    >
                      {/* MediaSlider feature is currently in BETA testing.
                    It should only be used for approved BETA Client Projects */}
                      {isBeta() ? (
                        <ProductMediaSlider
                          productId={productId}
                          variantId={variantId}
                          characteristics={characteristics}
                          aria-hidden={ariaHidden}
                          className={sliderClassName}
                          stacked={stacked}
                          thumbnailsContainer={thumbnailsContainer}
                        />
                      ) : (
                        <ProductImageSlider
                          productId={productId}
                          variantId={variantId}
                          aria-hidden={ariaHidden}
                          className={sliderClassName}
                          stacked={stacked}
                          thumbnailsContainer={thumbnailsContainer}
                        />
                      )}
                    </SurroundPortals>
                  </div>
                </SurroundPortals>
                <CTAButtons
                  productId={selectedVariantId || productId}
                  displayedProductId={variantId || productId}
                />
              </div>
              {thumbnails && !stacked && <div ref={setThumbnailsContainer} />}
            </div>
          </ProductListEntryProvider>
        </ProductListTypeProvider>
      )}
    </ProductContext.Consumer>
  );
};

Media.propTypes = {
  'aria-hidden': PropTypes.bool,
  className: PropTypes.string,
};

Media.defaultProps = {
  'aria-hidden': false,
  className: null,
};

export default Media;
