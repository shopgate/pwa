import { createMockStore } from '@shopgate/pwa-common/store';
import {
  openDeepLink,
  openPushNotification,
  openUniversalLink,
} from '@shopgate/pwa-common/action-creators/app';
import * as helpers from '../helpers';
import subscription from './deeplinkPush';

describe('Deeplink and push subscriptions', () => {
  const state = {};
  let trackSpy;
  let dispatch;

  beforeEach(() => {
    trackSpy = jest.spyOn(helpers, 'track').mockReturnValue(true);
    ({ dispatch } = createMockStore(() => state, [subscription]));
  });

  afterEach(() => {
    trackSpy.mockRestore();
  });

  it('should track an opened deeplink with its source app and campaign', () => {
    dispatch(openDeepLink({
      link: 'shop-10006://sale',
      sourceApp: 'com.example.mail',
    }));

    expect(trackSpy).toHaveBeenCalledWith('openDeepLink', {
      eventAction: 'shop-10006://sale',
      eventLabel: 'com.example.mail',
    }, state);
    expect(trackSpy).toHaveBeenCalledWith('setCampaignWithUrl', {
      url: 'shop-10006://sale',
      type: 'deeplink',
    }, state);
  });

  it('should track an opened push notification with its id and campaign', () => {
    dispatch(openPushNotification(123, 'https://example.com/sale'));

    expect(trackSpy).toHaveBeenCalledWith('openPushNotification', {
      eventAction: 'opened',
      eventLabel: '123',
    }, state);
    expect(trackSpy).toHaveBeenCalledWith('setCampaignWithUrl', {
      url: 'https://example.com/sale',
      notificationId: '123',
      type: 'push_message',
    }, state);
  });

  it('should track a universal link that was opened from the search of the device', () => {
    dispatch(openUniversalLink({
      link: 'https://example.com/item/1',
      wasOpenedFromSearchIndex: true,
    }));

    expect(trackSpy).toHaveBeenCalledWith('openUniversalLink', {
      eventAction: 'https://example.com/item/1',
      eventLabel: 'os_search',
    }, state);
    expect(trackSpy).toHaveBeenCalledWith('setCampaignWithUrl', {
      url: 'https://example.com/item/1',
      type: 'universal_link',
    }, state);
  });
});
