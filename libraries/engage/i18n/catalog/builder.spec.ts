import { configuration } from '@shopgate/pwa-common/collections';
import { IS_CONNECT_EXTENSION_ATTACHED } from '@shopgate/pwa-common/constants/Configuration';
import { buildTextCatalog } from './builder';
import type { LocaleTree, TextCatalogSources } from './types';

const themeLocales: Record<string, LocaleTree> = {
  'en-US': {
    cart: {
      title: 'Cart',
      note: 'Note',
    },
    login: { title: 'Login' },
    checkout: {
      summary: { headline: 'Summary' },
      payment: { title: 'Payment' },
      pickup_contact: { form: { firstName: 'First name' } },
    },
    titles: {
      cart: 'Cart',
      checkout: 'Checkout',
      store_finder: 'Store Finder',
    },
    formats: { price: 'USD' },
    supplementalData: { weekData: 'mon' },
  },
  'de-DE': {
    cart: { title: 'Warenkorb' },
    login: { title: 'Anmelden' },
    checkout: {
      summary: { headline: 'Zusammenfassung' },
      payment: { title: 'Zahlung' },
      pickup_contact: { form: { firstName: 'Vorname' } },
    },
    titles: {
      cart: 'Warenkorb',
      checkout: 'Kasse',
      store_finder: 'Filialfinder',
    },
  },
  'fr-FR': { cart: { title: 'Panier' } },
};

const extensionTranslations: Record<string, LocaleTree> = {
  '@shopgate/ext-a/locale/en-US': {
    login: { title: 'Sign in' },
    giftWrapping: { title: 'Gift wrapping' },
  },
  '@shopgate/ext-a/locale/de': { giftWrapping: { title: 'Geschenkverpackung' } },
  '@shopgate/ext-b/locale/en-US': {
    login: { title: 'Log in' },
    countries: { DE: 'Germany' },
  },
  '@shopgate/ext-c/locale/fr-FR': { cart: { title: 'Mon panier' } },
};

const createSources = (): TextCatalogSources => ({
  themeFiles: ['de-DE', 'en-US', 'fr-FR'],
  loadThemeLocale: jest.fn(file => Promise.resolve(themeLocales[file])),
  extensionTranslations,
});

describe('buildTextCatalog', () => {
  const { env } = process;

  beforeEach(() => {
    process.env = {
      ...env,
      LOCALE: 'en-GB',
      LOCALE_FILE: 'en-US',
    };
    configuration.set(IS_CONNECT_EXTENSION_ATTACHED, true);
  });

  afterAll(() => {
    process.env = env;
  });

  it('maps every locale to a theme file and loads each file once', async () => {
    const sources = createSources();
    const catalog = await buildTextCatalog(['en-us', 'en-gb', 'de-de', 'ja-jp'], sources);

    expect(catalog.buildLocale).toBe('en-gb');
    expect(catalog.buildFile).toBe('en-US');
    expect(catalog.locales).toEqual({
      'en-us': {
        file: 'en-US',
        match: 'exact',
      },
      'en-gb': {
        file: 'en-US',
        match: 'language',
      },
      'de-de': {
        file: 'de-DE',
        match: 'exact',
      },
      'ja-jp': {
        file: 'en-US',
        match: 'default',
      },
    });
    expect(sources.loadThemeLocale).toHaveBeenCalledTimes(2);
    expect(sources.loadThemeLocale).toHaveBeenCalledWith('en-US');
    expect(sources.loadThemeLocale).toHaveBeenCalledWith('de-DE');
  });

  it('returns the texts per file with null for missing texts', async () => {
    const { entries } = await buildTextCatalog(['en-us', 'de-de'], createSources());

    expect(entries['cart.title']).toEqual({
      category: 'cart',
      group: null,
      source: { type: 'theme' },
      texts: {
        'en-US': 'Cart',
        'de-DE': 'Warenkorb',
      },
    });
    expect(entries['cart.note'].texts).toEqual({
      'en-US': 'Note',
      'de-DE': null,
    });
  });

  it('lists the extensions that change a theme text and shows the merged text', async () => {
    const { entries } = await buildTextCatalog(['en-us', 'de-de'], createSources());

    expect(entries['login.title']).toEqual({
      category: 'login',
      group: null,
      source: {
        type: 'theme',
        changedBy: ['@shopgate/ext-a', '@shopgate/ext-b'],
      },
      texts: {
        'en-US': 'Log in',
        'de-DE': 'Anmelden',
      },
    });
  });

  it('puts extension-only keys into the category of the extension', async () => {
    const { entries } = await buildTextCatalog(['en-us', 'de-de', 'fr-fr'], createSources());

    expect(entries['giftWrapping.title']).toEqual({
      category: 'extension:@shopgate/ext-a',
      group: null,
      source: {
        type: 'extension',
        id: '@shopgate/ext-a',
      },
      texts: {
        'en-US': 'Gift wrapping',
        'de-DE': 'Geschenkverpackung',
        'fr-FR': null,
      },
    });
    expect(entries['cart.title'].source).toEqual({
      type: 'theme',
      changedBy: ['@shopgate/ext-c'],
    });
  });

  it.each([
    ['@shopgate/pdp-native-share/en-US', '@shopgate/pdp-native-share'],
    ['@shopgate/harbor-freight/BrazeLocale/en-US', '@shopgate/harbor-freight'],
  ])('takes the extension id of %s', async (extensionLocale, extensionId) => {
    const { entries } = await buildTextCatalog(['en-us'], {
      ...createSources(),
      extensionTranslations: {
        [extensionLocale]: {
          login: { title: 'Sign in' },
          share: { title: 'Share' },
        },
      },
    });

    expect(entries['login.title'].source).toEqual({
      type: 'theme',
      changedBy: [extensionId],
    });
    expect(entries['share.title'].category).toBe(`extension:${extensionId}`);
  });

  it('leaves out texts whose key contains a dot', async () => {
    const { entries } = await buildTextCatalog(['en-us'], {
      ...createSources(),
      loadThemeLocale: jest.fn(() => Promise.resolve({
        cart: {
          title: 'Cart',
          errors: { item: { 'shopgate.cart.updateProducts': 'Update failed' } },
        },
      })),
    });

    expect(Object.keys(entries).filter(key => key.startsWith('cart.'))).toEqual(['cart.title']);
  });

  it('leaves out protected roots', async () => {
    const { entries } = await buildTextCatalog(['en-us'], createSources());
    const keys = Object.keys(entries);

    expect(keys.some(key => /^(formats|supplementalData|countries)\./.test(key))).toBe(false);
  });

  it('assigns groups by ungrouped keys, group keys and namespaces', async () => {
    const { entries, unavailableGroups } = await buildTextCatalog(['en-us'], createSources());

    expect(unavailableGroups).toEqual([]);
    expect(entries['checkout.summary.headline'].group).toBeNull();
    expect(entries['checkout.payment.title'].group).toBe('checkout');
    expect(entries['checkout.pickup_contact.form.firstName'].group).toBe('account');
    expect(entries['titles.checkout'].group).toBe('checkout');
    expect(entries['titles.store_finder'].group).toBe('locations');
    expect(entries['titles.cart'].group).toBeNull();
  });

  it('leaves out the groups this build cannot show', async () => {
    configuration.set(IS_CONNECT_EXTENSION_ATTACHED, false);

    const { entries, unavailableGroups } = await buildTextCatalog(['en-us'], createSources());

    expect(unavailableGroups).toEqual(['checkout', 'account', 'locations']);
    expect(Object.keys(entries)).toEqual([
      'cart.title',
      'cart.note',
      'login.title',
      'checkout.summary.headline',
      'titles.cart',
      'giftWrapping.title',
    ]);
  });
});
