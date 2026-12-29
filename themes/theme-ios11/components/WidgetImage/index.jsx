import { useRef } from 'react';
import PropTypes from 'prop-types';
import { useImageFadeIn } from '@shopgate/engage/core/hooks';
import { isInFirstImageWidget } from '@shopgate/engage/page/helpers';
import { makeStyles } from '@shopgate/engage/styles';

const useStyles = makeStyles()({
  image: {
    display: 'block',
    width: '100%',
  },
});

/**
 * The image of the image and image slider widgets.
 * @param {Object} props The props for the img element.
 * @returns {JSX.Element}
 */
const WidgetImage = ({ alt, ...imgProps }) => {
  const { classes, cx } = useStyles();
  const imageRef = useRef(null);
  const fadeInClassName = useImageFadeIn(imageRef, true, isInFirstImageWidget);

  return (
    <img ref={imageRef} alt={alt} className={cx(classes.image, fadeInClassName)} {...imgProps} />
  );
};

WidgetImage.propTypes = {
  alt: PropTypes.string,
};

WidgetImage.defaultProps = {
  alt: undefined,
};

export default WidgetImage;
