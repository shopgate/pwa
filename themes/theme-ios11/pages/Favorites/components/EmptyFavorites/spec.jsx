import { render, screen } from '@testing-library/react';
import EmptyFavorites from './index';

jest.mock('@shopgate/engage/recently-viewed-products', () => ({
  // eslint-disable-next-line react/prop-types
  RecentlyViewedProducts: ({ area }) => <p>{`recently viewed in ${area}`}</p>,
  useRecentlyViewedProductsOfArea: () => ({ isVisible: true }),
}));

describe('<EmptyFavorites />', () => {
  it('shows the text and the recently viewed products', () => {
    render(<EmptyFavorites />);

    expect(screen.getByText('favorites.empty')).toBeInTheDocument();
    expect(screen.getByText('recently viewed in favorites')).toBeInTheDocument();
  });
});
