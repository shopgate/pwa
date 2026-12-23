import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import ItemFavoritesButton from './index';

jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: ({ children }) => children,
  FavoritesButton: ({ active }) => (active ? 'Active heart' : 'Inactive heart'),
}));

const mockedStore = configureStore();

/**
 * @param {Array} items The items on the wish list.
 * @param {Object} [shopSettings={}] The shop settings.
 */
const renderButton = (items, shopSettings = {}) => {
  render((
    <Provider
      store={mockedStore({
        favorites: { products: { byList: { DEFAULT: { items } } } },
        product: {
          productsById: {
            1234: {
              productData: {
                id: '1234',
                flags: { hasVariants: false },
              },
            },
          },
          variantsByProductId: {},
        },
        settings: { shopSettings },
      })}
    >
      <ItemFavoritesButton productId="1234" />
    </Provider>
  ));
};

describe('<ItemFavoritesButton />', () => {
  it('should be active when the product is on the wish list', () => {
    renderButton([{ productId: '1234' }]);
    expect(screen.getByText('Active heart')).toBeInTheDocument();
  });

  it('should be inactive when the product is not on the wish list', () => {
    renderButton([{ productId: '5678' }]);
    expect(screen.getByText('Inactive heart')).toBeInTheDocument();
  });

  it('should be inactive when the wish list is not loaded on app start', () => {
    renderButton([{ productId: '1234' }], { loadWishlistOnAppStartEnabled: false });
    expect(screen.getByText('Inactive heart')).toBeInTheDocument();
  });
});
