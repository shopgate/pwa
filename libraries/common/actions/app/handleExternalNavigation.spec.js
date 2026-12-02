import { closeInAppBrowser } from '@shopgate/pwa-core';
import { isAndroid } from '../../selectors/client';
import handleLink from './handleLink';
import handleExternalNavigation from './handleExternalNavigation';

jest.mock('@shopgate/pwa-core', () => ({
  closeInAppBrowser: jest.fn(),
}));

jest.mock('../../selectors/client', () => ({
  isAndroid: jest.fn(),
}));

jest.mock('./handleLink', () => jest.fn(() => 'handleLinkThunk'));

describe('handleExternalNavigation()', () => {
  const dispatch = jest.fn();
  const getState = jest.fn(() => ({}));

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should close the in-app browser and open the path', () => {
    isAndroid.mockReturnValue(true);
    handleExternalNavigation({ path: '/cart', originalUrl: 'https://example.com/cart' })(
      dispatch,
      getState
    );

    expect(closeInAppBrowser).toHaveBeenCalledWith(true);
    expect(handleLink).toHaveBeenCalledWith({ link: '/cart' });
    expect(dispatch).toHaveBeenCalledWith('handleLinkThunk');
  });
});
