import React, {
  useCallback, useEffect, useMemo, useRef,
} from 'react';
import PropTypes from 'prop-types';
import times from 'lodash/times';
import { i18n } from '@shopgate/engage/core/helpers';
import { usePulse } from '@shopgate/engage/core/hooks/html/usePulse';
import { makeStyles } from '@shopgate/engage/styles';
import StarIcon from '../icons/StarIcon';
import StarHalfIcon from '../icons/StarHalfIcon';
import { RATING_SCALE_DIVISOR } from './constants';

const DISPLAY_KEYS = ['small', 'big', 'large'];

const ICON_SIZES = {
  small: '1em',
  big: '1.24em',
  large: '2.3em',
};

const useStyles = makeStyles()(theme => ({
  container: {
    position: 'relative',
    display: 'inline-flex',
    verticalAlign: 'middle',
    maxWidth: '100%',
  },
  icon: {
    display: 'inline-block',
    verticalAlign: 'middle',
    outline: 0,
  },
  iconGapSmall: {
    marginRight: '0.1em',
  },
  iconGapBig: {
    marginRight: '0.12em',
  },
  iconGapLarge: {
    marginRight: '0.23em',
  },
  emptyStars: {
    color: theme.components.ratingStars.empty,
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'nowrap',
  },
  filledStars: {
    position: 'absolute',
    left: 0,
    top: 0,
    // Purely decorative overlay: let every pointer event fall through to the
    // empty-star buttons underneath, which span all slots and handle selection.
    // Without this, the invisible spacers/half-stars cover the higher-index
    // buttons and swallow clicks in selectable mode.
    pointerEvents: 'none',
    color: theme.components.ratingStars.filled,
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'nowrap',
  },
}));

const numStars = 5;

/**
 * The rating stars component.
 * @param {Object} props The component props.
 * @returns {JSX}
 */
const RatingStars = ({
  value,
  className,
  display,
  isSelectable,
  onSelection,
}) => {
  const { classes, cx } = useStyles();
  const pulse = usePulse();
  const starsRef = useRef(null);
  const tappedValueRef = useRef(null);
  const ratedStars = value / RATING_SCALE_DIVISOR;
  const numFullStars = Math.floor(ratedStars);
  const numHalfStars = Math.ceil(ratedStars - numFullStars);
  const size = ICON_SIZES[display];
  const getTextualFinal = useCallback(stars => (
    i18n.text('reviews.rating_stars', {
      rate: stars,
      maxRate: numStars,
    })
  ), []);

  const getTextualCTA = useCallback(stars => (
    i18n.text('reviews.press_to_rate_with_x_stars', { rate: stars })
  ), []);

  const handleSelection = useCallback((e, pos) => {
    const tappedValue = pos * RATING_SCALE_DIVISOR;
    tappedValueRef.current = tappedValue;
    e.target.value = tappedValue;
    onSelection(e);
  }, [onSelection]);

  useEffect(() => {
    if (tappedValueRef.current === value) {
      Array.from(starsRef.current.children).forEach((layer) => {
        Array.from(layer.children).slice(0, numFullStars).forEach(star => pulse(star));
      });
    }

    tappedValueRef.current = null;
  }, [numFullStars, pulse, value]);

  const iconClassName = cx(
    classes.icon,
    display === 'small' && classes.iconGapSmall,
    display === 'big' && classes.iconGapBig,
    display === 'large' && classes.iconGapLarge
  );
  const rootClassName = cx(classes.container, className, 'ui-shared__rating-stars');

  const emptyStars = useMemo(() => [
    ...times(numStars, (i) => {
      const pos = i + 1;
      const starProps = {
        className: iconClassName,
        key: pos,
        ...(isSelectable) && {
          'aria-label': getTextualCTA(pos),
          role: 'button',
          onClick: e => handleSelection(e, pos),
        },
      };

      return (
        <div {...starProps}>
          <StarIcon size={size} />
        </div>
      );
    }),
  ], [iconClassName, isSelectable, getTextualCTA, handleSelection, size]);

  const filledStars = useMemo(() => [
    ...times(numFullStars, (i) => {
      const pos = i + 1;
      const starProps = {
        className: iconClassName,
        key: numStars + pos,
        // Decorative duplicate of the underlying empty-star button; hidden from
        // assistive tech and non-interactive (the empty layer handles clicks).
        ...(isSelectable) && {
          'aria-hidden': true,
        },
      };

      return (
        <div {...starProps}>
          <StarIcon size={size} />
        </div>
      );
    }),
    ...times(numHalfStars, i => (
      <div className={iconClassName} key={i + numFullStars}>
        <StarHalfIcon size={size} />
      </div>
    )),
    // Invisible spacers keep the filled layer the same width as the empty
    // layer (both always span numStars slots) so the two overlapping rows
    // shrink in lockstep and stay aligned in tight spaces.
    ...times(Math.max(numStars - numFullStars - numHalfStars, 0), i => (
      <div
        className={iconClassName}
        style={{ width: size }}
        key={`placeholder-${i}`}
        aria-hidden
      />
    )),
  ], [iconClassName, numFullStars, numHalfStars, size, isSelectable]);

  return (
    <div
      ref={starsRef}
      role={isSelectable ? undefined : 'img'}
      className={rootClassName}
      aria-label={getTextualFinal(ratedStars)}
      data-test-id={`ratedStars: ${ratedStars}`}
    >
      <div className={cx(classes.emptyStars, 'rating-stars-empty')}>
        {emptyStars}
      </div>
      <div className={cx(classes.filledStars, 'rating-stars-filled')}>
        {filledStars}
      </div>
    </div>
  );
};

RatingStars.propTypes = {
  value: PropTypes.number.isRequired,
  className: PropTypes.string,
  display: PropTypes.oneOf(DISPLAY_KEYS),
  isSelectable: PropTypes.bool,
  onSelection: PropTypes.func,
};

RatingStars.defaultProps = {
  className: '',
  display: 'small',
  isSelectable: false,
  onSelection: () => {
  },
};

export default RatingStars;
