import React from 'react';
import { render, screen } from '@testing-library/react';
import ItemPrice from './index';

jest.mock('@shopgate/engage/product', () => ({
  ProductGridPrice: ({ product }) => product.price.unitPrice,
}));
jest.mock('@shopgate/engage/components');
jest.mock('@shopgate/engage/category', () => ({
  PRODUCT_ITEM_PRICE: 'PRODUCT_ITEM_PRICE',
  PRODUCT_ITEM_PRICE_AFTER: 'PRODUCT_ITEM_PRICE_AFTER',
  PRODUCT_ITEM_PRICE_BEFORE: 'PRODUCT_ITEM_PRICE_BEFORE',
}));

const props = {
  product: {
    id: '1234',
    price: { unitPrice: 19.99 },
  },
};

const display = {
  price: false,
};

describe('<ItemPrice />', () => {
  it('should render the price of the product', () => {
    render(<ItemPrice {...props} />);
    expect(screen.getByText('19.99')).toBeInTheDocument();
  });

  it('should not render the price when it is switched off', () => {
    render(<ItemPrice {...props} display={display} />);
    expect(screen.queryByText('19.99')).not.toBeInTheDocument();
  });
});
