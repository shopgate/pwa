import { i18n, getWeekDaysOrder } from '../i18n';

jest.unmock('../i18n');

const mockedWarn = jest.fn();
const mockedError = jest.fn();
jest.mock('@shopgate/pwa-core/helpers', () => ({
  logger: {
    warn: (...args) => mockedWarn(...args),
    error: (...args) => mockedError(...args),
  },
}));

describe('i18n', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const methods = ['text', 'price', 'date', 'time', 'number'];
  methods.forEach((m) => {
    it(`should log error when i18n.${m} is used before init`, () => {
      i18n[m]();
      expect(mockedError).toHaveBeenCalled();
    });
  });

  it('should translate', () => {
    const locales = {
      test: {
        string: 'Test string: {bar}',
      },
    };

    i18n.init({
      locales,
      lang: 'en-US',
    });

    expect(i18n.text('test.string', { bar: 'testProperty' })).toBe('Test string: testProperty');
    expect(i18n.price(1000, 'USD', 2)).toBe('$1,000.00');
    expect(i18n.date(new Date(0).getDate())).toBe('Jan 1, 1970');
    expect(i18n.time(new Date(0).getDate()).match(/PM|AM/).length).toBe(1);
    expect(i18n.number(1000, 2)).toBe('1,000.00');
  });

  it('should consider a custom currency locale', () => {
    i18n.init({
      locales: {},
      lang: 'en-US',
      currencyLocale: 'en-IL',
    });

    expect(i18n.price(1000, 'EUR', 2)).toBe('€1,000.00');
  });

  it('should warn on another init', () => {
    i18n.init({});
    expect(mockedWarn).toHaveBeenCalled();
  });

  describe('getWeekDaysOrder', () => {
    it('should set mon to first day', () => {
      i18n.init({ locales: { supplementalData: { weekData: { firstDay: 'mon' } } } });
      expect(getWeekDaysOrder()).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
    });
    it('should set sat to first day', () => {
      i18n.init({ locales: { supplementalData: { weekData: { firstDay: 'sat' } } } });
      expect(getWeekDaysOrder()).toEqual(['sat', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri']);
    });
  });

  describe('has', () => {
    beforeEach(() => {
      i18n.init({
        locales: {
          test: {
            string: 'Test string',
          },
        },
        lang: 'en-US',
      });
    });

    it('should return true when the translation key resolves', () => {
      expect(i18n.has('test.string')).toBe(true);
    });

    it('should return false when the translation key is missing', () => {
      expect(i18n.has('test.missing')).toBe(false);
    });
  });

  describe('setOverrides', () => {
    const locales = {
      cart: {
        title: 'Cart',
        added: '{count, plural, =0 {# no items added} one {{count} item added} other {{count} items added}}',
        greeting: 'Hello {name}, {mood, select, happy {great to see you} other {welcome}}',
      },
      formats: {
        distance: 'km',
      },
      countries: {
        DE: 'Germany',
      },
    };

    beforeEach(() => {
      i18n.init({
        locales,
        lang: 'en-US',
      });
    });

    it('should show an override and keep the other texts', () => {
      expect(i18n.text('cart.title')).toBe('Cart');

      expect(i18n.setOverrides({ 'cart.title': 'Basket' })).toEqual([]);

      expect(i18n.text('cart.title')).toBe('Basket');
      expect(i18n.getPath('cart.title')).toBe('Basket');
      expect(i18n.text('cart.added', { count: 2 })).toBe('2 items added');
    });

    it('should replace the overrides of a previous call', () => {
      i18n.setOverrides({ 'cart.title': 'Basket' });
      i18n.setOverrides({});

      expect(i18n.text('cart.title')).toBe('Cart');
      expect(locales.cart.title).toBe('Cart');
    });

    it('should add own snippets that are not in the locales', () => {
      expect(i18n.setOverrides({ 'custom.tabBar.sale': 'Sale' })).toEqual([]);

      expect(i18n.text('custom.tabBar.sale')).toBe('Sale');
      expect(i18n.has('custom.tabBar.sale')).toBe(true);
    });

    it('should accept variables the default uses, also inside plural and select options', () => {
      expect(i18n.setOverrides({
        'cart.added': '{count, plural, one {# article} other {{count} articles}}',
        'cart.greeting': 'Hi {name}!',
      })).toEqual([]);

      expect(i18n.text('cart.added', { count: 1 })).toBe('1 article');
      expect(i18n.text('cart.greeting', { name: 'Ann' })).toBe('Hi Ann!');
    });

    it('should reject invalid overrides and keep their defaults', () => {
      const invalidKeys = i18n.setOverrides({
        'cart.title': 'Save {10% now',
        'cart.added': '{count, plural, one {one item}}',
        'cart.greeting': 'Only <b>{name}</b>',
        'cart.unknown': 'Hi {name}',
        'custom.tabBar.sale': 'Sale {percent}',
        'custom.tabBar.number': 42,
      });

      expect(invalidKeys).toEqual([
        'cart.title',
        'cart.added',
        'cart.greeting',
        'cart.unknown',
        'custom.tabBar.sale',
        'custom.tabBar.number',
      ]);
      expect(i18n.text('cart.title')).toBe('Cart');
      expect(i18n.text('cart.added', { count: 3 })).toBe('3 items added');
      expect(i18n.has('custom.tabBar.sale')).toBe(false);
    });

    it('should reject a variable the default text does not use', () => {
      expect(i18n.setOverrides({ 'cart.greeting': 'Hello {cout}' })).toEqual(['cart.greeting']);
      expect(i18n.text('cart.greeting', {
        name: 'Ann',
        mood: 'happy',
      })).toBe('Hello Ann, great to see you');
    });

    it('should reject keys under the protected roots', () => {
      expect(i18n.setOverrides({
        'formats.distance': 'mi',
        'countries.DE': 'Deutschland',
      })).toEqual(['formats.distance', 'countries.DE']);

      expect(i18n.getPath('formats.distance')).toBe('km');
      expect(i18n.text('countries.DE')).toBe('Germany');
    });

    it('should increase the revision and notify subscribers on every call', () => {
      const listener = jest.fn();
      const unsubscribe = i18n.subscribe(listener);
      const { revision } = i18n;

      i18n.setOverrides({ 'cart.title': 'Basket' });
      i18n.setOverrides({ 'cart.title': 'Basket' });

      expect(i18n.revision).toBe(revision + 2);
      expect(listener).toHaveBeenCalledTimes(2);

      unsubscribe();
      i18n.setOverrides({});

      expect(listener).toHaveBeenCalledTimes(2);
    });

    it('should leave the formatters untouched', () => {
      const { price, date } = i18n;

      i18n.setOverrides({ 'cart.title': 'Basket' });

      expect(i18n.price).toBe(price);
      expect(i18n.date).toBe(date);
    });
  });

  it('should return default text for missing translation', () => {
    const locales = {
      test: {
        string: 'Test string: {bar}',
      },
    };
    i18n.init({
      locales,
      lang: 'en-US',
    });

    expect(i18n.textWithDefault('test.missing', 'Default text'))
      .toBe('Default text');
  });
});
