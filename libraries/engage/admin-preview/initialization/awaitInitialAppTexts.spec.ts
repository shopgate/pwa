import { withScope, captureMessage } from '@sentry/browser';
import { getReferrerOrigin, isAppTextsAdminPreviewActive } from '../helpers';
import { applyAppTexts } from '../helpers/appTexts';
import { awaitInitialAppTexts } from './awaitInitialAppTexts';

jest.mock('../helpers', () => ({
  ...jest.requireActual('../helpers'),
  isAppTextsAdminPreviewActive: jest.fn(() => true),
  getReferrerOrigin: jest.fn(() => 'https://admin-mono.shopgate.com'),
}));

jest.mock('../helpers/appTexts', () => ({
  ...jest.requireActual('../helpers/appTexts'),
  applyAppTexts: jest.fn(() => ({
    type: 'appTextsApplied',
    payload: {
      locale: 'en-us',
      invalidKeys: ['cart.broken'],
    },
  })),
}));

jest.mock('@sentry/browser', () => ({
  withScope: jest.fn(),
  captureMessage: jest.fn(),
}));

const REQUEST_TIMEOUT = 3000;
const ALLOWED_ORIGIN = 'https://admin-mono.shopgate.com';

const message = {
  type: 'receiveAppTexts',
  payload: {
    texts: {
      'en-us': { 'cart.title': 'Basket' },
      'de-de': { 'cart.title': 'Korb' },
    },
  },
};

const { texts } = message.payload;

/**
 * Delivers a message to the listener awaitInitialAppTexts registered. jsdom does not let a test set
 * `origin` or `source` on a real postMessage, so the event is constructed and dispatched directly.
 * @param data The message payload.
 * @param options Overrides for the two fields the origin guard checks.
 * @param options.origin The origin the event claims to come from.
 * @param options.source The window the event claims to come from.
 */
const deliver = (
  data: unknown,
  options: { origin?: string; source?: unknown } = {}
) => {
  const { origin = ALLOWED_ORIGIN, source = window.parent } = options;
  const event = new MessageEvent('message', { data });

  Object.defineProperty(event, 'origin', { value: origin });
  Object.defineProperty(event, 'source', { value: source });

  window.dispatchEvent(event);
};

describe('engage > admin-preview > awaitInitialAppTexts', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
      LOCALE: 'en-GB',
      LOCALE_FILE: 'en-US',
    };
    (isAppTextsAdminPreviewActive as jest.Mock).mockReturnValue(true);
    (withScope as jest.Mock).mockImplementation((callback: (scope: unknown) => void) => {
      callback({
        setLevel: jest.fn(),
        setExtra: jest.fn(),
      });
    });
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    process.env = originalEnv;
  });

  it('should resolve without announcing anything outside the preview', async () => {
    (isAppTextsAdminPreviewActive as jest.Mock).mockReturnValue(false);
    const postMessage = jest.spyOn(window.parent, 'postMessage');

    await expect(awaitInitialAppTexts()).resolves.toBeUndefined();

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('should announce readiness with the build locale and file to the embedding admin', () => {
    const postMessage = jest.spyOn(window.parent, 'postMessage');

    awaitInitialAppTexts();

    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(
      {
        type: 'appTextsPreviewReady',
        payload: {
          features: ['appTexts'],
          buildLocale: 'en-gb',
          buildFile: 'en-US',
        },
      },
      ALLOWED_ORIGIN
    );
  });

  it('should not announce readiness to a foreign embedder', () => {
    (getReferrerOrigin as jest.Mock).mockReturnValueOnce('https://attacker.example');
    const postMessage = jest.spyOn(window.parent, 'postMessage');

    awaitInitialAppTexts();

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('should apply the first texts and answer the admin before it resolves', async () => {
    const promise = awaitInitialAppTexts();
    const postMessage = jest.spyOn(window.parent, 'postMessage');

    deliver(message);

    await expect(promise).resolves.toBeUndefined();
    expect(applyAppTexts).toHaveBeenCalledWith(texts);
    expect(postMessage).toHaveBeenCalledWith(
      {
        type: 'appTextsApplied',
        payload: {
          locale: 'en-us',
          invalidKeys: ['cart.broken'],
        },
      },
      ALLOWED_ORIGIN
    );
  });

  it('should ignore untrusted messages and other message types', () => {
    awaitInitialAppTexts();

    deliver(message, { origin: 'https://evil.example.com' });
    deliver(message, { source: {} });
    deliver({
      ...message,
      type: 'receiveFrontendSettings',
    });

    expect(applyAppTexts).not.toHaveBeenCalled();
  });

  it('should resolve and report to Sentry when no texts arrive', async () => {
    const promise = awaitInitialAppTexts();

    jest.advanceTimersByTime(REQUEST_TIMEOUT);

    await expect(promise).resolves.toBeUndefined();
    expect(captureMessage).toHaveBeenCalledWith('Waiting for the initial app texts took too long');
    expect(applyAppTexts).not.toHaveBeenCalled();
  });

  it('should stop listening once it settled, leaving the bridge in charge', async () => {
    const promise = awaitInitialAppTexts();

    deliver(message);
    await promise;

    deliver(message);
    jest.advanceTimersByTime(REQUEST_TIMEOUT);

    expect(applyAppTexts).toHaveBeenCalledTimes(1);
    expect(captureMessage).not.toHaveBeenCalled();
  });
});
