import { getRecentlyViewedProductIds, getRecentlyViewedProducts } from './index';

const state = {
  recentlyViewedProducts: { productIds: ['new', 'missing', 'inactive', 'variant', 'old'] },
  product: {
    productsById: {
      old: {
        productData: {
          id: 'old',
          active: true,
        },
      },
      inactive: {
        productData: {
          id: 'inactive',
          active: false,
        },
      },
      variant: {
        productData: {
          id: 'variant',
          active: true,
          baseProductId: 'old',
        },
      },
      new: {
        productData: {
          id: 'new',
          active: true,
        },
      },
    },
  },
};

describe('recently viewed products selectors', () => {
  it('returns no products without the slice', () => {
    expect(getRecentlyViewedProductIds({})).toEqual([]);
  });

  it('returns the available products, last viewed first', () => {
    expect(getRecentlyViewedProducts(state).map(({ id }) => id)).toEqual(['new', 'old']);
  });
});
