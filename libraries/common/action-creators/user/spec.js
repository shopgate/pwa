import {
  requestLogin,
  successLogin,
  errorLogin,
  successLogout,
  errorLogout,
} from './index';
import {
  REQUEST_LOGIN,
  SUCCESS_LOGIN,
  ERROR_LOGIN,
  SUCCESS_LOGOUT,
  ERROR_LOGOUT,
} from '../../constants/ActionTypes';
import { DEFAULT_LOGIN_STRATEGY } from '../../constants/user';

const messages = [{
  type: 'EUNKNOWN',
  message: 'Something went wrong',
  code: 1337,
}];

describe('Action Creators: user', () => {
  describe('requestLogin()', () => {
    it('should work as expected', () => {
      const user = 'super@user.com';
      const password = 'super#password';
      const expected = {
        type: REQUEST_LOGIN,
        user,
        password,
        strategy: DEFAULT_LOGIN_STRATEGY,
      };
      expect(requestLogin(user, password)).toEqual(expected);
    });
  });

  describe('successLogin()', () => {
    it('should work as expected with no parameters', () => {
      const expected = {
        type: SUCCESS_LOGIN,
        redirect: undefined,
        strategy: DEFAULT_LOGIN_STRATEGY,
      };
      expect(successLogin()).toEqual(expected);
    });

    it('should work as expected with parameters', () => {
      const redirect = '/some/url';
      const strategy = 'custom';
      const expected = {
        type: SUCCESS_LOGIN,
        redirect,
        strategy,
      };
      expect(successLogin(redirect, strategy)).toEqual(expected);
    });

    it('should pass the session lifetime and the source of the login on', () => {
      expect(successLogin(false, 'basic', 3600, { source: 'biometric' })).toEqual({
        type: SUCCESS_LOGIN,
        redirect: false,
        strategy: 'basic',
        sessionLifetimeInSeconds: 3600,
        source: 'biometric',
      });
    });
  });

  describe('errorLogin()', () => {
    it('should work as expected', () => {
      const expected = {
        type: ERROR_LOGIN,
        code: 'EUNKNOWN',
        messages,
      };
      expect(errorLogin(messages, 'EUNKNOWN')).toEqual(expected);
    });

    it('should work as expected when the messages parameter is empty', () => {
      const expected = {
        type: ERROR_LOGIN,
        code: 'EUNKNOWN',
        messages: [],
      };
      expect(errorLogin(undefined, 'EUNKNOWN')).toEqual(expected);
    });

    it('should work as expected when the code paramter is empty', () => {
      const expected = {
        type: ERROR_LOGIN,
        code: '',
        messages,
      };
      expect(errorLogin(messages)).toEqual(expected);
    });
  });

  describe('successLogout()', () => {
    it('should work as expected when called without parameter', () => {
      const expected = {
        type: SUCCESS_LOGOUT,
        notify: true,
        autoLogout: false,
      };
      expect(successLogout()).toEqual(expected);
    });

    it('should work as expected when called with true', () => {
      const expected = {
        type: SUCCESS_LOGOUT,
        notify: true,
        autoLogout: false,
      };
      expect(successLogout(true)).toEqual(expected);
    });

    it('should work as expected when called with false', () => {
      const expected = {
        type: SUCCESS_LOGOUT,
        notify: false,
        autoLogout: false,
      };
      expect(successLogout(false)).toEqual(expected);
    });

    it('should work as expected when called with autoLogout parameter', () => {
      const expected = {
        type: SUCCESS_LOGOUT,
        notify: true,
        autoLogout: true,
      };
      expect(successLogout(undefined, true)).toEqual(expected);
    });
  });

  describe('errorLogout()', () => {
    it('should work as expected', () => {
      const expected = {
        type: ERROR_LOGOUT,
        messages,
        autoLogout: false,
      };
      expect(errorLogout(messages)).toEqual(expected);
    });

    it('should work as expected when the messages parameter is empty', () => {
      const expected = {
        type: ERROR_LOGOUT,
        messages: [],
        autoLogout: false,
      };
      expect(errorLogout()).toEqual(expected);
    });

    it('should work as expected when called with autoLogout parameter', () => {
      const expected = {
        type: ERROR_LOGOUT,
        messages,
        autoLogout: true,
      };
      expect(errorLogout(messages, true)).toEqual(expected);
    });
  });
});
