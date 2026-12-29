import UIEvents from '@shopgate/pwa-core/emitters/ui';

export const VIEW_SCROLL_TO_TOP = 'View.scrollToTop';

/**
 * Scrolls the view that is currently shown to the top.
 */
export const scrollViewToTop = () => {
  UIEvents.emit(VIEW_SCROLL_TO_TOP);
};
