import { isAvailable, Keyboard } from '@shopgate/native-modules';
import { togglePageScroll } from './pageScroll';

jest.mock('@shopgate/native-modules', () => ({
  isAvailable: jest.fn(),
  Keyboard: { setPageScrollLock: jest.fn(() => Promise.resolve()) },
}));

describe('engage/core/helpers/pageScroll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('locks and unlocks the page scroll through the native modules', () => {
    (isAvailable as jest.Mock).mockReturnValue(true);

    togglePageScroll();
    expect(Keyboard.setPageScrollLock).toHaveBeenLastCalledWith({ enabled: true });

    togglePageScroll(false);
    expect(Keyboard.setPageScrollLock).toHaveBeenLastCalledWith({ enabled: false });

    togglePageScroll(true);
    expect(Keyboard.setPageScrollLock).toHaveBeenLastCalledWith({ enabled: true });
  });

  it('does nothing without native modules', () => {
    (isAvailable as jest.Mock).mockReturnValue(false);

    togglePageScroll();

    expect(Keyboard.setPageScrollLock).not.toHaveBeenCalled();
  });

  it('ignores the error of apps without the function', async () => {
    (isAvailable as jest.Mock).mockReturnValue(true);
    (Keyboard.setPageScrollLock as jest.Mock)
      .mockReturnValueOnce(Promise.reject(new Error('unsupported')));

    expect(() => togglePageScroll()).not.toThrow();
    await Promise.resolve();
  });
});
