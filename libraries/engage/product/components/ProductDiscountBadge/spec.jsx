import React from 'react';
import { render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-redux';
import { DEFAULT_APP_SETTINGS } from '@shopgate/engage/settings/reducers/appSettings';
import { mockedProduct1, mockedStateWithDiscount, mockedStateWithoutDiscount } from './mock';
import ProductDiscountBadge from './index';

jest.mock('@shopgate/engage/components');

describe('<ProductDiscountBadge />', () => {
  const mockedStore = configureStore();

  /**
   * createComponent
   * @param {Object} mockedState mockedState
   * @return {*}
   */
  const createComponent = (mockedState) => {
    const store = mockedStore(mockedState);
    return render(
      <Provider store={store}>
        <ProductDiscountBadge productId={mockedProduct1.productId} />
      </Provider>
    );
  };

  it('should render without discount', () => {
    const wrapper = createComponent(mockedStateWithoutDiscount);
    expect(wrapper.asFragment()).toMatchSnapshot();
  });

  it('should render with discount', () => {
    const wrapper = createComponent(mockedStateWithDiscount);
    expect(wrapper.asFragment()).toMatchSnapshot();
  });

  it.each([
    [true, 1],
    [false, 0],
  ])('should respect the app setting %p', (showOnProductPage, badgeCount) => {
    createComponent({
      ...mockedStateWithDiscount,
      settings: {
        appSettings: {
          ...DEFAULT_APP_SETTINGS,
          product: {
            ...DEFAULT_APP_SETTINGS.product,
            discountBadge: { showOnProductPage },
          },
        },
      },
    });

    expect(screen.queryAllByText('-12%')).toHaveLength(badgeCount);
  });

  it.each([
    ['the discount of the variant', 30, ['-30%']],
    ['no badge for a variant without a discount', 0, []],
  ])('should show %s', (_, discount, badges) => {
    const { productsById } = mockedStateWithDiscount.product;
    const store = mockedStore({
      product: {
        productsById: {
          ...productsById,
          variant: { productData: { price: { discount } } },
        },
      },
    });
    render(
      <Provider store={store}>
        <ProductDiscountBadge productId={mockedProduct1.productId} variantId="variant" />
      </Provider>
    );

    expect(screen.queryAllByText(/%$/).map(badge => badge.textContent)).toEqual(badges);
  });

  it('should show the badge by default', () => {
    createComponent(mockedStateWithDiscount);

    expect(screen.getByText('-12%')).toBeInTheDocument();
  });
});
