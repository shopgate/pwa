import { render, screen } from '@testing-library/react';
import Empty from './index';

jest.mock('@shopgate/engage/recently-viewed-products', () => ({
  RecentlyViewedProducts: () => <p>recently viewed</p>,
  useRecentlyViewedProductsOfArea: () => ({ isVisible: true }),
}));

describe('<CartEmpty />', () => {
  it('should render', () => {
    const { container } = render(<Empty />);

    expect(container.querySelector('[data-test-id="emptyCartPlaceHolderString"]'))
      .toHaveTextContent('cart.empty');
    expect(screen.getByText('recently viewed')).toBeInTheDocument();
    expect(container.querySelector('.empty-cart__image svg')).toBeInTheDocument();
    expect(container.querySelector('.empty-cart__image img')).not.toBeInTheDocument();
  });
});
