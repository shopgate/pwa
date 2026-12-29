import { receiveUrl, requestUrl, errorUrl } from '../../action-creators/url';
import reducer from './index';

describe('Url reducer', () => {
  it('should remove the old url while a new one is loaded', () => {
    const previous = {
      register: {
        url: 'https://example.com/old',
        isFetching: false,
        expires: 1893456000000,
      },
    };

    expect(reducer(previous, requestUrl('register'))).toEqual({
      register: {
        url: null,
        isFetching: true,
        expires: 0,
      },
    });
  });

  it('should store a received url with its expiry date', () => {
    const action = receiveUrl('register', 'https://example.com/register', '2030-01-01T00:00:00.000Z');

    expect(reducer({}, action)).toEqual({
      register: {
        url: 'https://example.com/register',
        isFetching: false,
        expires: 1893456000000,
      },
    });
  });

  it('should stop loading when a url could not be fetched', () => {
    const previous = {
      register: {
        url: null,
        isFetching: true,
        expires: 0,
      },
    };

    expect(reducer(previous, errorUrl('register'))).toEqual({
      register: {
        url: null,
        isFetching: false,
        expires: 0,
      },
    });
  });
});
