import type { i18n as I18n } from '@shopgate/engage/core/helpers/i18n';
import type { applyAppTexts as ApplyAppTexts } from './appTexts';

jest.unmock('@shopgate/engage/core/helpers/i18n');

describe('engage > admin-preview > helpers > applyAppTexts', () => {
  const { env } = process;
  let i18n: typeof I18n;
  let applyAppTexts: typeof ApplyAppTexts;

  beforeEach(() => {
    process.env = {
      ...env,
      LOCALE: 'en-GB',
    };

    jest.isolateModules(() => {
      ({ i18n } = jest.requireActual('@shopgate/engage/core/helpers/i18n'));
      ({ applyAppTexts } = jest.requireActual('./appTexts'));
    });

    i18n.init({
      locales: { cart: { title: 'Cart' } },
      lang: 'en-US',
    });
  });

  afterAll(() => {
    process.env = env;
  });

  it('should apply the texts of the build locale on the first message', () => {
    expect(applyAppTexts({ 'de-de': { 'cart.title': 'Korb' } })).toEqual({
      type: 'appTextsApplied',
      payload: {
        locale: 'en-gb',
        invalidKeys: [],
      },
    });
    expect(i18n.revision).toBe(1);
  });

  it('should answer an identical message without applying the texts again', () => {
    const first = applyAppTexts({
      'en-gb': {
        'cart.title': 'Basket',
        'formats.price': 'x',
      },
    });
    const second = applyAppTexts({
      'en-gb': {
        'formats.price': 'x',
        'cart.title': 'Basket',
      },
    });

    expect(second).toEqual(first);
    expect(second.payload.invalidKeys).toEqual(['formats.price']);
    expect(i18n.revision).toBe(1);
    expect(i18n.text('cart.title')).toBe('Basket');
  });

  it('should apply changed texts', () => {
    applyAppTexts({ 'en-gb': { 'cart.title': 'Basket' } });
    applyAppTexts({ 'en-gb': { 'cart.title': 'Bag' } });

    expect(i18n.revision).toBe(2);
    expect(i18n.text('cart.title')).toBe('Bag');

    applyAppTexts({});

    expect(i18n.revision).toBe(3);
    expect(i18n.text('cart.title')).toBe('Cart');
  });
});
