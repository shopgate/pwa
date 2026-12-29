import { appDidStart } from '../../action-creators/app';
import { toggleLoggedIn } from '../../action-creators/user';
import reducer from './login';

describe('User login reducer', () => {
  it('should mark the user as logged in', () => {
    const previous = { isLoggedIn: false };

    expect(reducer(previous, toggleLoggedIn(true)).isLoggedIn).toBe(true);
  });

  it('should mark the user as logged out and remove the session expiry', () => {
    const previous = {
      isLoggedIn: true,
      expires: 1893456000000,
    };

    expect(reducer(previous, toggleLoggedIn(false))).toEqual({
      isLoggedIn: false,
      strategy: null,
      expires: null,
    });
  });

  it('should enable a disabled login again when the app starts', () => {
    const previous = { disabled: true };

    expect(reducer(previous, appDidStart('/')).disabled).toBe(false);
  });
});
