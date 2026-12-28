import { requestUser, receiveUser, errorUser } from '../../action-creators/user';
import reducer from './data';

describe('User data reducer', () => {
  it('should keep the user data while it is loaded again', () => {
    const previous = {
      firstName: 'John',
      isFetching: false,
    };

    expect(reducer(previous, requestUser())).toEqual({
      firstName: 'John',
      isFetching: true,
    });
  });

  it('should store the received user', () => {
    const previous = { isFetching: true };
    const user = {
      firstName: 'John',
      mail: 'john@doe.com',
    };

    expect(reducer(previous, receiveUser(user))).toEqual({
      firstName: 'John',
      mail: 'john@doe.com',
      isFetching: false,
    });
  });

  it('should remove the user data when the user could not be fetched', () => {
    const previous = {
      firstName: 'John',
      isFetching: true,
    };

    expect(reducer(previous, errorUser(new Error('failed')))).toEqual({ isFetching: false });
  });
});
