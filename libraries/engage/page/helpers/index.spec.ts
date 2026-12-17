import { getProductSearchParamsFromProductsInputConfig } from './index';
import type { ProductsWidgetInputValue } from './index';

describe('getProductSearchParamsFromProductsInputConfig', () => {
  it.each([
    [{ brand: 'Nordkap' }, 'brand', 'Nordkap'],
    [{ manualItemNumbers: ['1', '2'] }, 'productIds', ['1', '2']],
    ['recentlyViewed', 'recentlyViewed', ''],
  ])('maps the source %p', (products, productsSearchType, productsSearchValue) => {
    expect(getProductSearchParamsFromProductsInputConfig(products as ProductsWidgetInputValue))
      .toEqual({
        productsSearchType,
        productsSearchValue,
      });
  });
});
