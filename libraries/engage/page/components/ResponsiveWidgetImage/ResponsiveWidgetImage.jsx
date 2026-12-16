import React, { useMemo, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { makeStyles, useResponsiveValue } from '@shopgate/engage/styles';
import { useParallax } from 'react-scroll-parallax';
import { useImageFadeIn } from '@shopgate/engage/core/hooks/html/useImageFadeIn';
import { isAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import { parseImageUrl } from '../../helpers';

/**
 * @callback OnImageRatioChange
 * @param {string} ratio - The new image ratio, e.g. "1920/1080".
 */

/**
 * @typedef {Object} CustomResponsiveImageProps
 * @property {boolean} [enableParallax] Whether to enable the parallax effect.
 * @property {number|string} [borderRadius] The border radius to apply to the image.
 * @property {Breakpoint} [breakpoint] The breakpoint from which on a higher resolution image should
 * be loaded.
 * @property {boolean} [isBanner] Whether the image is used as a banner (full width and height of
 * its container).
 * @property {OnImageRatioChange} [onImageRatioChange] Called when the aspect ratio of the image
 * changes.
 */

/** @typedef {import('@shopgate/engage/styles').Theme} Theme */
/** @typedef {Theme['breakpoints']['keys'][0]} Breakpoint */
/** @typedef {React.ImgHTMLAttributes<HTMLImageElement>} ImgProps */
/** @typedef {CustomResponsiveImageProps & ImgProps} ResponsiveImageProps */

const useStyles = makeStyles()({
  preventSave: {
    userSelect: 'none',
    pointerEvents: 'none',
  },
  image: {
    width: '100%',
    height: 'auto',
    display: 'block',
  },
  container: {
    width: '100%',
    overflow: 'hidden',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerContainer: {
    overflow: 'hidden',
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  banner: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
});

/**
 * Checks whether an image belongs to the first widget of the page that shows an image.
 * @param {HTMLImageElement} image The image.
 * @returns {boolean}
 */
const isInFirstImageWidget = (image) => {
  const widget = image.closest('[data-widget-name]');
  const firstImage = image.closest('.engage__widgets')?.querySelector('img');

  return !!widget && widget.contains(firstImage);
};

/**
 * @param {ResponsiveImageProps} props The component props.
 * @returns {JSX.Element}
 */
const ResponsiveWidgetImage = ({
  src,
  alt,
  breakpoint,
  className,
  enableParallax = false,
  isBanner = false,
  borderRadius = 0,
  onLoad,
  onImageRatioChange,
  ...imgProps
}) => {
  const { classes, cx } = useStyles();
  const [imageHeight, setImageHeight] = useState(0);
  const [imageWidth, setImageWidth] = useState(0);

  // If parallax is to soft, increase this value.
  const parallaxPercent = 15;
  const parallax = useParallax({
    translateY: [`-${parallaxPercent}`, `${parallaxPercent}`],
    disabled: !enableParallax,
  });
  const fadeInClassName = useImageFadeIn(parallax.ref, true, isInFirstImageWidget);

  /**
   * Handles the image load event
   * We set the aspect ratio of the container based on the image dimensions
   * to prevent white spaces in the layout while the image is moving.
   * The aspect ratio is calculated with the parallaxPercent
   * @param {React.SyntheticEvent<HTMLImageElement, Event>} event The load event.
   */
  const handleImageLoad = (event) => {
    const width = event.currentTarget.naturalWidth;
    const height = event.currentTarget.naturalHeight;

    setImageWidth(width);
    setImageHeight(height);

    if (typeof onLoad === 'function') {
      onLoad(event);
    }
  };

  const containerRatio = useMemo(() => {
    const heightReduction = enableParallax
      ? ((imageHeight / 100) * (parallaxPercent + 7))
      : 0;
    return `${imageWidth}/${imageHeight - heightReduction}`;
  }, [enableParallax, imageHeight, imageWidth]);

  const src2x = useMemo(() => parseImageUrl(src, true), [src]);
  const imgSrc = useResponsiveValue({
    xs: src,
    [breakpoint]: src2x,
  });

  useEffect(() => {
    if (typeof onImageRatioChange === 'function') {
      onImageRatioChange(containerRatio);
    }
  }, [containerRatio, onImageRatioChange]);

  return (
    <div
      className={cx({
        [classes.bannerContainer]: isBanner,
        [classes.container]: !isBanner,
      })}
      style={{
        borderRadius,
        ...(!isBanner && enableParallax ? { aspectRatio: containerRatio } : {}),
      }}
    >
      <img
        src={imgSrc}
        ref={parallax.ref}
        alt={alt}
        // In the CMS page-preview iframe, native lazy loading defers the image load after the admin
        // re-posts an updated page config and never triggers it again, so widget images stay at
        // height 0 until a resize forces the browser to re-evaluate. Load eagerly there; keep lazy
        // loading for the live app.
        loading={isAdminPreviewActive() ? 'eager' : 'lazy'}
        className={cx(classes.preventSave, classes.image, fadeInClassName, {
          [classes.banner]: isBanner,
        }, className)}
        onLoad={handleImageLoad}
        style={{
          ...(enableParallax && isBanner ? { height: `${100 + parallaxPercent * 2}%` } : {}),
        }}
        {...imgProps}
      />
    </div>
  );
};

ResponsiveWidgetImage.propTypes = {
  alt: PropTypes.string,
  borderRadius: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  breakpoint: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl']),
  className: PropTypes.string,
  enableParallax: PropTypes.bool,
  isBanner: PropTypes.bool,
  onImageRatioChange: PropTypes.func,
  onLoad: PropTypes.func,
  src: PropTypes.string,
};

ResponsiveWidgetImage.defaultProps = {
  src: null,
  alt: null,
  breakpoint: 'md',
  className: null,
  enableParallax: false,
  isBanner: false,
  borderRadius: 0,
  onLoad: undefined,
  onImageRatioChange: undefined,
};

/**
 * The ResponsiveWidgetImage component renders an image that adapts to different screen sizes.
 * It renders a image with higher resolution on larger screens
 * It can apply a parallax effect when scrolling.
 *
 * @param {ResponsiveImageProps} props The component props.
 * @returns {JSX.Element}
 */
const Protector = ({ src, ...rest }) => {
  if (!src) {
    return null;
  }
  // Only render the actual ResponsiveWidgetImage if a src is provided to avoid errors from
  // the useParallax hook.
  return <ResponsiveWidgetImage src={src} {...rest} />;
};

Protector.propTypes = {
  src: PropTypes.string,
};

Protector.defaultProps = {
  src: null,
};

export default Protector;
