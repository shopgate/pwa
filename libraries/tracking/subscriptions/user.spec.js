import { loginDidFail$ } from '@shopgate/engage/user';
import { registrationSuccess$ } from '../streams/user';
import * as helpers from '../helpers';
import subscription from './user';

const mockedGetUser = jest.fn().mockReturnValue('getUser');
jest.mock('../selectors/user', () => ({
  makeGetUser: () => mockedGetUser,
}));

describe('User subscriptions', () => {
  const subscribe = jest.fn();
  const getState = jest.fn().mockReturnValue('getState');
  const trackSpy = jest.spyOn(helpers, 'track');

  beforeEach(() => {
    jest.clearAllMocks();
    subscription(subscribe);
  });

  describe('loginSuccess$', () => {
    let callback;

    beforeEach(() => {
      [[, callback]] = subscribe.mock.calls;
    });

    it('should track the loginSuccess event', () => {
      callback({ getState });
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith('loginSuccess', 'getUser', 'getState');
    });
  });

  describe('loginDidFail$', () => {
    let stream;
    let callback;

    beforeEach(() => {
      [, [stream, callback]] = subscribe.mock.calls;
    });

    it('should subscribe the the correct stream', () => {
      expect(stream).toBe(loginDidFail$);
    });

    it('should track the loginFailed event', () => {
      callback({ getState });
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith('loginFailed', undefined, 'getState');
    });
  });

  describe('registrationSuccess$', () => {
    let stream;
    let callback;

    beforeEach(() => {
      [,, [stream, callback]] = subscribe.mock.calls;
    });

    it('should subscribe to the correct stream', () => {
      expect(stream).toBe(registrationSuccess$);
    });

    it('should track the completedRegistration event', () => {
      callback({ getState });
      expect(trackSpy).toHaveBeenCalledTimes(1);
      expect(trackSpy).toHaveBeenCalledWith(
        'completedRegistration',
        { registrationType: 'E-Mail' },
        'getState'
      );
    });
  });
});
