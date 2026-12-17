import { getProductSearchParamsFromProductsInputConfig } from './index';
import type { ProductsWidgetInputConfig } from './index';

describe('getProductSearchParamsFromProductsInputConfig', () => {
  it.each([
    [{ brand: 'Nordkap' }, 'brand', 'Nordkap'],
    [{ manualItemNumbers: ['1', '2'] }, 'productIds', ['1', '2']],
    [{ recentlyViewed: true }, 'recentlyViewed', true],
  ])('maps the source %p', (products, productsSearchType, productsSearchValue) => {
    expect(getProductSearchParamsFromProductsInputConfig(products as ProductsWidgetInputConfig))
      .toEqual({
        productsSearchType,
        productsSearchValue,
      });
  });
});
