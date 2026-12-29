import { memo } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { REVIEW_FEATURE_RATING_SUMMARY } from '@shopgate/engage/reviews/constants';
import {
  getReviewSummary,
  hasReviewFeature,
  isProductReviewsExcerptPending,
} from '@shopgate/engage/reviews/selectors';
import {
  PlaceholderLabel,
  RatingStars,
  SurroundPortals,
} from '@shopgate/engage/components';
import { PRODUCT_RATING } from '@shopgate/engage/product/constants';
import RatingCount from '@shopgate/engage/reviews/components/Reviews/components/RatingCount';
import { useShowRatingStars } from '@shopgate/engage/product/hooks';
import { useReviewVisibility } from '@shopgate/engage/reviews/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import type { ReviewsProductState } from '@shopgate/pwa-common-commerce/reviews/types/reviews';
import type { ReviewSettingsState } from '@shopgate/pwa-common-commerce/reviews/types/reviewSettings';

type RatingState = ReviewsProductState & ReviewSettingsState;

const useStyles = makeStyles()(theme => ({
  container: {
    display: 'flex',
    alignItems: 'center',
    lineHeight: '12px',
    marginBottom: theme.spacing(1),
  },
  placeholder: {
    width: 120,
    height: 24,
    marginBottom: 0,
  },
}));

/**
 * Scrolls page to reviews excerpt.
 * @param behavior The scroll behavior.
 */
const scrollToRating = (behavior: ScrollBehavior) => {
  const reviewsExcerpt = document.getElementById('reviewsExcerpt');

  if (
    typeof reviewsExcerpt !== 'object' ||
    !reviewsExcerpt ||
    !reviewsExcerpt.offsetTop ||
    !reviewsExcerpt.closest
  ) {
    return;
  }

  const article = reviewsExcerpt.closest('article');

  if (!article) {
    return;
  }

  article.scroll({
    top: reviewsExcerpt.offsetTop - 30,
    behavior,
  });
};

interface RatingProps {
  /** The id of the product whose rating is shown. */
  productId?: string | null;
}

/**
 * The Rating component.
 * @returns The rendered component.
 */
const Rating = ({ productId = null }: RatingProps) => {
  const { classes, cx } = useStyles();
  const reduceMotion = useReduceMotion();
  const summary = useSelector(
    (state: RatingState) => getReviewSummary(state, { productId }),
    shallowEqual
  );
  const isSummaryPending = useSelector((state: RatingState) => (
    hasReviewFeature(state, REVIEW_FEATURE_RATING_SUMMARY)
    && isProductReviewsExcerptPending(state, { productId })
  ));
  const { showReviews } = useReviewVisibility();
  const showRatings = useShowRatingStars(summary);
  const showPlaceholder = showReviews && !summary && isSummaryPending;

  return (
    <SurroundPortals portalName={PRODUCT_RATING}>
      {showRatings && summary &&
      <div
        className={classes.container}
        onClick={() => scrollToRating(reduceMotion ? 'auto' : 'smooth')}
        role="presentation"
      >
        <RatingStars value={summary.average ?? 0} display="big" />
        <RatingCount count={summary.count} prominent />
      </div>}
      {showPlaceholder && (
        <div className={classes.container}>
          <PlaceholderLabel
            className={cx(classes.placeholder, 'engage__product__rating__placeholder')}
          />
        </div>
      )}
    </SurroundPortals>
  );
};

export default memo(Rating);
