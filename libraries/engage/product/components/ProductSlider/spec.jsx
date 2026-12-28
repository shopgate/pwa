import React from 'react';
import { render } from '@testing-library/react';
import ProductSlider from './index';

jest.mock('./hooks', () => ({
  useSlidesPerView: jest.fn(() => 2.3),
}));

jest.mock('@shopgate/engage/components', () => {
  const Swiper = ({ children }) => children;
  Swiper.Item = ({ children }) => children;
  Swiper.Item.displayName = 'Swiper.Item';
  return {
    Swiper,
  };
});

jest.mock('@shopgate/engage/core/hooks', () => {
  const ProductCard = ({ productId }) => `Card ${productId} `;
  return {
    useThemeComponents: () => ({ ProductCard }),
  };
});

describe('<ProductSlider />', () => {
  it('should render a product card of the theme per product in the given order', () => {
    const { container } = render(<ProductSlider productIds={['prod2', 'prod1']} />);
    expect(container).toHaveTextContent(/^Card prod2 Card prod1$/);
  });

  it('should render a custom item instead of the product card of the theme', () => {
    const CustomItem = ({ productId }) => `Custom ${productId}`;
    const { container } = render(<ProductSlider productIds={['prod1']} item={CustomItem} />);
    expect(container).toHaveTextContent(/^Custom prod1$/);
  });
});
