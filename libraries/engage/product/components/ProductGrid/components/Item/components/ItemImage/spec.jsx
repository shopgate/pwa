import React from 'react';
import { render, screen } from '@testing-library/react';
import ItemImage from './index';

jest.mock('@shopgate/engage/components');
jest.mock('@shopgate/engage/product', () => ({
  ProductImage: ({ src, alt }) => `${alt}: ${src}`,
}));

describe('<ItemImage />', () => {
  it('should render the product image with the product name as alternative text', () => {
    render(<ItemImage productId="1234" imageUrl="http://www.google.com/image.png" name="FooBar" />);

    expect(screen.getByText('FooBar: http://www.google.com/image.png')).toBeInTheDocument();
  });
});
