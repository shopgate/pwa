import { RECEIVE_URL } from '../../constants/ActionTypes';
import { receiveUrl } from './index';

const url = 'https://www.myshop.com/checkout';
const urlType = 'checkout';

describe('Action Creators: url', () => {
  describe('receiveUrl()', () => {
    it('should work as expected when no expires parameter is passed', () => {
      const expected = {
        type: RECEIVE_URL,
        url,
        urlType,
        expires: null,
      };
      expect(receiveUrl(urlType, url)).toEqual(expected);
    });
  });
});
