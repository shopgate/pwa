import { OPEN_PUSH_NOTIFICATION } from '../../constants/ActionTypes';
import { openPushNotification } from './index';

describe('Action Creators: app', () => {
  describe('openPushNotification()', () => {
    const notificationId = 'abc123';

    it('should work as expected when the link is empty', () => {
      const expected = {
        type: OPEN_PUSH_NOTIFICATION,
        notificationId,
        link: '',
      };
      expect(openPushNotification(notificationId)).toEqual(expected);
    });
  });
});
