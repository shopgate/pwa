import { isAvailable, Keyboard } from '@shopgate/native-modules';

/**
 * Locks or unlocks the scrolling of the whole page in the iOS app. While it is locked, the page
 * stays in place when the keyboard opens. The PWA scrolls in its own containers and makes room for
 * the keyboard itself. Outside of the app, on Android and in older apps it does nothing.
 * @param locked Whether the page scroll is locked.
 */
export const togglePageScroll = (locked = true) => {
  if (!isAvailable()) {
    return;
  }

  Keyboard.setPageScrollLock({ enabled: locked }).catch(() => undefined);
};
