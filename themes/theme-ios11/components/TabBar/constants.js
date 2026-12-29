import { BEFORE, AFTER } from '@shopgate/pwa-common/constants/Portals';

export const TAB_HOME = 'home';
export const TAB_BROWSE = 'browse';
export const TAB_CART = 'cart';
export const TAB_MORE = 'more';
export const TAB_NONE = 'none';
export const TAB_FAVORITES = 'favorites';

const HOME_ICON = `${TAB_HOME}-icon`;
const BROWSE_ICON = `${TAB_BROWSE}-icon`;
const CART_ICON = `${TAB_CART}-icon`;
const MORE_ICON = `${TAB_MORE}-icon`;
const FAVORITES_ICON = `${TAB_FAVORITES}-icon`;

export const TAB_BAR = 'tab-bar';
export const TAB_BAR_BEFORE = `${TAB_BAR}.${BEFORE}`;
export const TAB_BAR_AFTER = `${TAB_BAR}.${AFTER}`;

export const TAB_BAR_HOME_BEFORE = `${TAB_BAR}.${TAB_HOME}.${BEFORE}`;
export const TAB_BAR_HOME = `${TAB_BAR}.${TAB_HOME}`;
export const TAB_BAR_HOME_AFTER = `${TAB_BAR}.${TAB_HOME}.${AFTER}`;

export const TAB_BAR_BROWSE_BEFORE = `${TAB_BAR}.${TAB_BROWSE}.${BEFORE}`;
export const TAB_BAR_BROWSE = `${TAB_BAR}.${TAB_BROWSE}`;
export const TAB_BAR_BROWSE_AFTER = `${TAB_BAR}.${TAB_BROWSE}.${AFTER}`;

export const TAB_BAR_CART_BEFORE = `${TAB_BAR}.${TAB_CART}.${BEFORE}`;
export const TAB_BAR_CART = `${TAB_BAR}.${TAB_CART}`;
export const TAB_BAR_CART_AFTER = `${TAB_BAR}.${TAB_CART}.${AFTER}`;

export const TAB_BAR_MORE_BEFORE = `${TAB_BAR}.${TAB_MORE}.${BEFORE}`;
export const TAB_BAR_MORE = `${TAB_BAR}.${TAB_MORE}`;
export const TAB_BAR_MORE_AFTER = `${TAB_BAR}.${TAB_MORE}.${AFTER}`;

export const TAB_BAR_FAVORITES_BEFORE = `${TAB_BAR}.${TAB_FAVORITES}.${BEFORE}`;
export const TAB_BAR_FAVORITES = `${TAB_BAR}.${TAB_FAVORITES}`;
export const TAB_BAR_FAVORITES_AFTER = `${TAB_BAR}.${TAB_FAVORITES}.${AFTER}`;

export const TAB_BAR_HOME_ICON = `${TAB_BAR}.${HOME_ICON}`;
export const TAB_BAR_BROWSE_ICON = `${TAB_BAR}.${BROWSE_ICON}`;
export const TAB_BAR_CART_ICON = `${TAB_BAR}.${CART_ICON}`;
export const TAB_BAR_MORE_ICON = `${TAB_BAR}.${MORE_ICON}`;
export const TAB_BAR_FAVORITES_ICON = `${TAB_BAR}.${FAVORITES_ICON}`;

export const ENABLE_TAB_BAR = 'ENABLE_TAB_BAR';
export const DISABLE_TAB_BAR = 'DISABLE_TAB_BAR';

export const SHOW_TAB_BAR = 'SHOW_TAB_BAR';
export const HIDE_TAB_BAR = 'HIDE_TAB_BAR';

export const SET_TAB_LAST_ROUTE = 'SET_TAB_LAST_ROUTE';

export const TAB_BAR_WIDE_MIN_WIDTH = 600;

/**
 * Whether the iOS tab bar keeps its glass look with the border while it stands in the status column
 * of the iPhone Duo. Without it only the icons and the highlight show.
 */
export const TAB_BAR_COLUMN_GLASS = false;

export const NO_RELATIVE_COLOR = '@supports not (color: oklch(from red l c h))';
