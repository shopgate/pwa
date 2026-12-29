import { DEFAULT_APP_SETTINGS } from '@shopgate/engage/settings/reducers/appSettings';
import { getFreeShipping, hasShippedProducts } from './selectors';
import type { FreeShippingState } from './selectors';

const createState = (
  totals: { type: string; amount: number }[],
  freeShippingBar = {
    show: true,
    threshold: 50,
  },
  items: unknown[] = [],
  isTaxIncluded = true
) => ({
  cart: {
    data: {
      items,
      totals,
      isTaxIncluded,
    },
  },
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      cart: {
        ...DEFAULT_APP_SETTINGS.cart,
        freeShippingBar,
      },
    },
  },
}) as unknown as FreeShippingState;

const grandTotal = (amount: number) => ({
  type: 'grandTotal',
  amount,
});

describe('free shipping selectors', () => {
  it('leaves the shipping costs out of the cart value', () => {
    const state = createState([
      grandTotal(47),
      {
        type: 'shipping',
        amount: 5,
      },
      {
        type: 'shipping',
        amount: 2,
      },
    ]);

    expect(getFreeShipping(state)).toEqual({
      threshold: 50,
      missingAmount: 10,
      progress: 80,
    });
  });

  it('counts the total, which already contains the discounts', () => {
    const state = createState([
      {
        type: 'subTotal',
        amount: 60,
      },
      {
        type: 'discount',
        amount: 20,
      },
      grandTotal(40),
    ]);

    expect(getFreeShipping(state)?.missingAmount).toBe(10);
  });

  it('leaves the tax out only when the prices are shown without it', () => {
    const totals = [
      {
        type: 'tax',
        amount: 4,
      },
      grandTotal(51),
    ];

    expect(getFreeShipping(createState(totals, undefined, [], false))?.missingAmount).toBe(3);
    expect(getFreeShipping(createState(totals, undefined, [], true))?.missingAmount).toBe(0);
  });

  it('is complete when the amount is reached or exceeded', () => {
    expect(getFreeShipping(createState([grandTotal(50)]))).toEqual({
      threshold: 50,
      missingAmount: 0,
      progress: 100,
    });
    expect(getFreeShipping(createState([grandTotal(80)]))?.progress).toBe(100);
  });

  it('is not complete while a cent is missing', () => {
    const freeShipping = getFreeShipping(createState([grandTotal(49.99)]));

    expect(freeShipping?.missingAmount).toBe(0.01);
    expect(freeShipping?.progress).toBeLessThan(100);
  });

  it('is complete with a free shipping coupon', () => {
    expect(getFreeShipping(createState([grandTotal(40)], undefined, [{
      type: 'coupon',
      coupon: { freeShipping: true },
    }]))).toEqual({
      threshold: 50,
      missingAmount: 0,
      progress: 100,
    });
  });

  it('is not complete with another coupon', () => {
    expect(getFreeShipping(createState([grandTotal(40)], undefined, [{
      type: 'coupon',
      coupon: { freeShipping: false },
    }]))?.missingAmount).toBe(10);
  });

  it('is null when the bar is off or has no amount', () => {
    expect(getFreeShipping(createState([grandTotal(40)], {
      show: false,
      threshold: 50,
    }))).toBeNull();
    expect(getFreeShipping(createState([grandTotal(40)], {
      show: true,
      threshold: 0,
    }))).toBeNull();
  });

  it.each([
    [[{ type: 'product' }], true],
    [[{
      type: 'product',
      fulfillment: { method: 'directShip' },
    }], true],
    [[{
      type: 'product',
      fulfillment: { method: 'BOPIS' },
    }, { type: 'coupon' }], false],
  ])('knows whether the items %j are shipped', (items, expected) => {
    expect(hasShippedProducts(createState([], undefined, items))).toBe(expected);
  });
});
