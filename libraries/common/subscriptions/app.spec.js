import { appWillStart$, navigate$ } from '../streams';
import { embeddedMedia } from '../collections';
import { Vimeo, YouTube } from '../collections/media-providers';
import subscription from './app';

jest.unmock('@shopgate/pwa-core');
jest.mock('@shopgate/engage', () => ({ appConfig: {} }));
jest.mock('@shopgate/engage/core/helpers', () => ({}));

describe('App subscriptions', () => {
  const subscribe = jest.fn();

  /**
   * @param {Observable} stream$ The stream that emits.
   * @param {Object} [params] The params of the callback.
   */
  const emit = (stream$, params) => {
    const [, callback] = subscribe.mock.calls.find(([stream]) => stream === stream$);
    callback(params);
  };

  beforeAll(() => {
    subscription(subscribe);
  });

  it('should support Vimeo and YouTube videos when the app starts', () => {
    emit(appWillStart$, {
      dispatch: jest.fn(),
      action: { location: '/' },
    });

    expect(Array.from(embeddedMedia.providers)).toEqual([
      expect.any(Vimeo),
      expect.any(YouTube),
    ]);
  });

  it('should stop playing videos when the user opens another page', () => {
    const stop = jest.spyOn(embeddedMedia, 'stop');

    emit(navigate$);

    expect(stop).toHaveBeenCalledTimes(1);
  });
});
