import React from 'react';
import PropTypes from 'prop-types';
import LoadingIndicator from '@shopgate/pwa-ui-shared/LoadingIndicator';
import { View } from '@shopgate/engage/components';
import { useEmptyStateFadeIn } from '@shopgate/engage/core/hooks';
import { RecentlyViewedProducts } from '@shopgate/engage/recently-viewed-products';
import { BackBar } from 'Components/AppBar/presets';
import connect from './connector';
import EmptyFavorites from './components/EmptyFavorites';
import FavoritesList from './components/FavoritesList';

/**
 * @param {Object} props The component props.
 * @return {JSX}
 */
const Favorites = ({
  initialLoading,
  favoritesCount,
  hasMultipleFavoritesListsSupport,
}) => {
  const emptyStateRef = useEmptyStateFadeIn(favoritesCount > 0);

  if (initialLoading) {
    return (
      <View>
        <BackBar title="titles.favorites" />
        <LoadingIndicator />
      </View>
    );
  }

  return (
    <View aria-hidden={false}>
      <BackBar title="titles.favorites" />
      {favoritesCount > 0 || hasMultipleFavoritesListsSupport ? (
        <>
          <FavoritesList />
          {favoritesCount === 0 && <RecentlyViewedProducts area="favorites" />}
        </>
      ) : (
        <EmptyFavorites ref={emptyStateRef} />
      )}
    </View>
  );
};

Favorites.propTypes = {
  favoritesCount: PropTypes.number,
  hasMultipleFavoritesListsSupport: PropTypes.bool,
  initialLoading: PropTypes.bool,
};

Favorites.defaultProps = {
  initialLoading: true,
  hasMultipleFavoritesListsSupport: false,
  favoritesCount: 0,
};

export default connect(Favorites);
