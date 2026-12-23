import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProductName } from '@shopgate/engage/product';
import ItemName from './index';

// Resolve selectors against an empty state so they fall back to the built-in appSettings defaults.
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: selector => selector(undefined),
}));

jest.mock('@shopgate/engage/product', () => ({
  ProductName: jest.fn(({ name }) => name),
  ProductRatingStars: () => 'Rating',
}));

jest.mock('@shopgate/engage/components');

const props = {
  productId: '1234',
  name: 'Foo',
};

describe('<ItemName />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the name and the rating of the product', () => {
    render(<ItemName {...props} />);
    expect(screen.getByText(/Foo/)).toBeInTheDocument();
    expect(screen.getByText(/Rating/)).toBeInTheDocument();
  });

  it('should only hide the name when it is switched off', () => {
    render(<ItemName {...props} display={{ name: false }} />);
    expect(screen.queryByText(/Foo/)).not.toBeInTheDocument();
    expect(screen.getByText(/Rating/)).toBeInTheDocument();
  });

  it('should clamp the name to the configured tile line count', () => {
    render(<ItemName {...props} />);

    // The tile name line count comes from the appSettings channel; 3 is the built-in default.
    expect(ProductName.mock.calls[0][0].rows).toBe(3);
  });
});
