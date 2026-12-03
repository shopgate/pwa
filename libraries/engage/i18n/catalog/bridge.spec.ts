import { mountTextCatalogBridge } from './bridge';
import type { TextCatalogSources } from './types';

const ADMIN_ORIGIN = 'https://admin.shopgate.com';

const createSources = (): TextCatalogSources => ({
  themeFiles: ['en-US'],
  loadThemeLocale: jest.fn(() => Promise.resolve({ cart: { title: 'Cart' } })),
  extensionTranslations: {},
});

const flush = () => new Promise((resolve) => {
  setTimeout(resolve, 0);
});

const request = (origin = ADMIN_ORIGIN) => window.dispatchEvent(new MessageEvent('message', {
  data: {
    type: 'requestTextCatalog',
    payload: { locales: ['en-us'] },
  },
  origin,
  source: window,
}));

describe('mountTextCatalogBridge', () => {
  let postMessage: jest.SpyInstance;
  let addEventListener: jest.SpyInstance;

  beforeEach(() => {
    addEventListener = jest.spyOn(window, 'addEventListener');
    process.env.LOCALE = 'en-GB';
    process.env.LOCALE_FILE = 'en-US';
    postMessage = jest.spyOn(window, 'postMessage').mockImplementation(jest.fn());
    Object.defineProperty(document, 'referrer', {
      value: `${ADMIN_ORIGIN}/texts`,
      configurable: true,
    });
  });

  afterEach(() => {
    addEventListener.mock.calls.forEach(([type, listener]) => {
      window.removeEventListener(type, listener);
    });
    addEventListener.mockRestore();
    postMessage.mockRestore();
  });

  it('announces the catalog to an allowed referrer and answers requests', async () => {
    mountTextCatalogBridge(createSources());

    expect(postMessage).toHaveBeenCalledWith({
      type: 'textCatalogReady',
      payload: {
        features: ['textCatalog'],
        buildLocale: 'en-gb',
        buildFile: 'en-US',
      },
    }, ADMIN_ORIGIN);

    request();
    await flush();

    expect(postMessage).toHaveBeenLastCalledWith({
      type: 'textCatalog',
      payload: expect.objectContaining({
        entries: {
          'cart.title': expect.objectContaining({ texts: { 'en-US': 'Cart' } }),
        },
      }),
    }, ADMIN_ORIGIN);
  });

  it('ignores requests from other origins', async () => {
    Object.defineProperty(document, 'referrer', {
      value: '',
      configurable: true,
    });
    mountTextCatalogBridge(createSources());

    request('https://example.com');
    await flush();

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('answers with an error when a theme file fails to load', async () => {
    const sources = createSources();
    (sources.loadThemeLocale as jest.Mock).mockRejectedValue(new Error('Chunk failed'));
    mountTextCatalogBridge(sources);

    request();
    await flush();

    expect(postMessage).toHaveBeenLastCalledWith({
      type: 'textCatalogError',
      payload: { message: 'Chunk failed' },
    }, ADMIN_ORIGIN);
  });
});
