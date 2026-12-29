// FEATURES
const APP = 'app';
const APP_BAR = 'app-bar';
const APP_SETTINGS = 'app-settings';
const VIEW = 'view';
const PAGE = 'page';
const NAV_MENU = 'nav-menu';
const NO_RESULTS = 'no-results';
const USER_MENU = 'user-menu';
const FORM = 'form';

// CONTENTS
const GLOBALS = 'globals';
const ROUTES = 'routes';
const CONTENT = 'content';
const QUICK_LINKS = 'quick-links';
const HOME = 'home';
const LOGIN = 'login';
const SCANNER = 'scanner';
const REGISTER_LINK = 'register-link';
const TERMS = 'terms';
const PRIVACY = 'privacy';
const PRIVACY_SETTINGS = 'privacy-settings';
const IMPRINT = 'imprint';
const STORE_INFORMATION = 'store-information';
const STORE_INFORMATION_MORE = 'store-information-more';
const STORE_INFORMATION_ABOUT = 'store-information-about';
const MY_ACCOUNT = 'my-account';
const LOGOUT = 'logout';
const CONTAINER = 'container';
const DEFAULT = 'default';
const BACK = 'back';
const CLOSE = 'close';
const SIMPLE = 'simple';
const CART_BUTTON = 'cart-button';
const ITEMS = 'items';
const SUBMIT = 'submit';

// POSITIONS
export const BEFORE = 'before';
export const AFTER = 'after';
export const LEFT = 'left';
export const CENTER = 'center';
export const RIGHT = 'right';
export const BELOW = 'below';

export const APP_GLOBALS = `${APP}.${GLOBALS}`;
export const APP_ROUTES = `${APP}.${ROUTES}`;

export const VIEW_CONTENT_BEFORE = `${VIEW}.${CONTENT}.${BEFORE}`;
export const VIEW_CONTENT = `${VIEW}.${CONTENT}`;
export const VIEW_CONTENT_AFTER = `${VIEW}.${CONTENT}.${AFTER}`;

export const PAGE_CONTENT_BEFORE = `${PAGE}.${CONTENT}.${BEFORE}`;
export const PAGE_CONTENT = `${PAGE}.${CONTENT}`;
export const PAGE_CONTENT_AFTER = `${PAGE}.${CONTENT}.${AFTER}`;

export const PAGE_LOGIN_BEFORE = `${PAGE}.${LOGIN}.${BEFORE}`;
export const PAGE_LOGIN = `${PAGE}.${LOGIN}`;
export const PAGE_LOGIN_AFTER = `${PAGE}.${LOGIN}.${AFTER}`;

export const PAGE_LOGIN_FORM_BEFORE = `${PAGE}.${LOGIN}.${FORM}.${BEFORE}`;
export const PAGE_LOGIN_FORM = `${PAGE}.${LOGIN}.${FORM}`;
export const PAGE_LOGIN_FORM_AFTER = `${PAGE}.${LOGIN}.${FORM}.${AFTER}`;

export const PAGE_LOGIN_FORM_SUBMIT_BEFORE = `${PAGE}.${LOGIN}.${FORM}.${SUBMIT}.${BEFORE}`;
export const PAGE_LOGIN_FORM_SUBMIT = `${PAGE}.${LOGIN}.${FORM}.${SUBMIT}`;
export const PAGE_LOGIN_FORM_SUBMIT_AFTER = `${PAGE}.${LOGIN}.${FORM}.${SUBMIT}.${AFTER}`;

export const PAGE_LOGIN_REGISTER_LINK_BEFORE = `${PAGE}.${LOGIN}.${REGISTER_LINK}.${BEFORE}`;
export const PAGE_LOGIN_REGISTER_LINK = `${PAGE}.${LOGIN}.${REGISTER_LINK}`;
export const PAGE_LOGIN_REGISTER_LINK_AFTER = `${PAGE}.${LOGIN}.${REGISTER_LINK}.${AFTER}`;

export const NAV_MENU_CONTENT_BEFORE = `${NAV_MENU}.${CONTENT}.${BEFORE}`;
export const NAV_MENU_CONTENT_AFTER = `${NAV_MENU}.${CONTENT}.${AFTER}`;

export const NAV_MENU_APP_SETTINGS_BEFORE = `${NAV_MENU}.${APP_SETTINGS}.${BEFORE}`;
export const NAV_MENU_APP_SETTINGS = `${NAV_MENU}.${APP_SETTINGS}`;
export const NAV_MENU_APP_SETTINGS_AFTER = `${NAV_MENU}.${APP_SETTINGS}.${AFTER}`;

export const NAV_MENU_QUICK_LINKS = `${NAV_MENU}.${QUICK_LINKS}`;
export const NAV_MENU_QUICK_LINKS_BEFORE = `${NAV_MENU}.${QUICK_LINKS}.${BEFORE}`;
export const NAV_MENU_QUICK_LINKS_AFTER = `${NAV_MENU}.${QUICK_LINKS}.${AFTER}`;

export const NAV_MENU_QUICK_LINKS_ITEMS = `${NAV_MENU}.${QUICK_LINKS}.${ITEMS}`;
export const NAV_MENU_QUICK_LINKS_ITEMS_BEFORE = `${NAV_MENU}.${QUICK_LINKS}.${ITEMS}.${BEFORE}`;
export const NAV_MENU_QUICK_LINKS_ITEMS_AFTER = `${NAV_MENU}.${QUICK_LINKS}.${ITEMS}.${AFTER}`;

export const NAV_MENU_HOME_BEFORE = `${NAV_MENU}.${HOME}.${BEFORE}`;
export const NAV_MENU_HOME = `${NAV_MENU}.${HOME}`;
export const NAV_MENU_HOME_AFTER = `${NAV_MENU}.${HOME}.${AFTER}`;

export const NAV_MENU_SCANNER_BEFORE = `${NAV_MENU}.${SCANNER}.${BEFORE}`;
export const NAV_MENU_SCANNER = `${NAV_MENU}.${SCANNER}`;
export const NAV_MENU_SCANNER_AFTER = `${NAV_MENU}.${SCANNER}.${AFTER}`;

export const NAV_MENU_TERMS_BEFORE = `${NAV_MENU}.${TERMS}.${BEFORE}`;
export const NAV_MENU_TERMS = `${NAV_MENU}.${TERMS}`;
export const NAV_MENU_TERMS_AFTER = `${NAV_MENU}.${TERMS}.${AFTER}`;

export const NAV_MENU_PRIVACY_BEFORE = `${NAV_MENU}.${PRIVACY}.${BEFORE}`;
export const NAV_MENU_PRIVACY = `${NAV_MENU}.${PRIVACY}`;
export const NAV_MENU_PRIVACY_AFTER = `${NAV_MENU}.${PRIVACY}.${AFTER}`;

export const NAV_MENU_PRIVACY_SETTINGS_BEFORE = `${NAV_MENU}.${PRIVACY_SETTINGS}.${BEFORE}`;
export const NAV_MENU_PRIVACY_SETTINGS = `${NAV_MENU}.${PRIVACY_SETTINGS}`;
export const NAV_MENU_PRIVACY_SETTINGS_AFTER = `${NAV_MENU}.${PRIVACY_SETTINGS}.${AFTER}`;

export const NAV_MENU_IMPRINT_BEFORE = `${NAV_MENU}.${IMPRINT}.${BEFORE}`;
export const NAV_MENU_IMPRINT = `${NAV_MENU}.${IMPRINT}`;
export const NAV_MENU_IMPRINT_AFTER = `${NAV_MENU}.${IMPRINT}.${AFTER}`;

export const NAV_MENU_STORE_INFORMATION_BEFORE = `${NAV_MENU}.${STORE_INFORMATION}.${BEFORE}`;
export const NAV_MENU_STORE_INFORMATION = `${NAV_MENU}.${STORE_INFORMATION}`;
export const NAV_MENU_STORE_INFORMATION_AFTER = `${NAV_MENU}.${STORE_INFORMATION}.${AFTER}`;

export const NAV_MENU_STORE_INFORMATION_MORE_BEFORE = `${NAV_MENU}.${STORE_INFORMATION_MORE}.${BEFORE}`;
export const NAV_MENU_STORE_INFORMATION_MORE = `${NAV_MENU}.${STORE_INFORMATION_MORE}`;
export const NAV_MENU_STORE_INFORMATION_MORE_AFTER = `${NAV_MENU}.${STORE_INFORMATION_MORE}.${AFTER}`;

export const NAV_MENU_STORE_INFORMATION_ABOUT_BEFORE = `${NAV_MENU}.${STORE_INFORMATION_ABOUT}.${BEFORE}`;
export const NAV_MENU_STORE_INFORMATION_ABOUT = `${NAV_MENU}.${STORE_INFORMATION_ABOUT}`;
export const NAV_MENU_STORE_INFORMATION_ABOUT_AFTER = `${NAV_MENU}.${STORE_INFORMATION_ABOUT}.${AFTER}`;

export const NAV_MENU_MY_ACCOUNT_BEFORE = `${NAV_MENU}.${MY_ACCOUNT}.${BEFORE}`;
export const NAV_MENU_MY_ACCOUNT = `${NAV_MENU}.${MY_ACCOUNT}`;
export const NAV_MENU_MY_ACCOUNT_AFTER = `${NAV_MENU}.${MY_ACCOUNT}.${AFTER}`;

export const NAV_MENU_LOGOUT_BEFORE = `${NAV_MENU}.${LOGOUT}.${BEFORE}`;
export const NAV_MENU_LOGOUT = `${NAV_MENU}.${LOGOUT}`;
export const NAV_MENU_LOGOUT_AFTER = `${NAV_MENU}.${LOGOUT}.${AFTER}`;

export const NO_RESULTS_CONTENT_BEFORE = `${NO_RESULTS}.${CONTENT}.${BEFORE}`;
export const NO_RESULTS_CONTENT = `${NO_RESULTS}.${CONTENT}`;
export const NO_RESULTS_CONTENT_AFTER = `${NO_RESULTS}.${CONTENT}.${AFTER}`;

export const USER_MENU_CONTAINER_BEFORE = `${USER_MENU}.${CONTAINER}.${BEFORE}`;
export const USER_MENU_CONTAINER = `${USER_MENU}.${CONTAINER}`;
export const USER_MENU_CONTAINER_AFTER = `${USER_MENU}.${CONTAINER}.${AFTER}`;

export const USER_MENU_LOGIN_BEFORE = `${USER_MENU}.${LOGIN}.${BEFORE}`;
export const USER_MENU_LOGIN = `${USER_MENU}.${LOGIN}`;
export const USER_MENU_LOGIN_AFTER = `${USER_MENU}.${LOGIN}.${AFTER}`;

export const APP_BAR_DEFAULT_BEFORE = `${APP_BAR}.${DEFAULT}.${BEFORE}`;
export const APP_BAR_DEFAULT = `${APP_BAR}.${DEFAULT}`;
export const APP_BAR_DEFAULT_AFTER = `${APP_BAR}.${DEFAULT}.${AFTER}`;

export const APP_BAR_BACK_BEFORE = `${APP_BAR}.${BACK}.${BEFORE}`;
export const APP_BAR_BACK = `${APP_BAR}.${BACK}`;
export const APP_BAR_BACK_AFTER = `${APP_BAR}.${BACK}.${AFTER}`;

export const APP_BAR_CLOSE_BEFORE = `${APP_BAR}.${CLOSE}.${BEFORE}`;
export const APP_BAR_CLOSE = `${APP_BAR}.${CLOSE}`;
export const APP_BAR_CLOSE_AFTER = `${APP_BAR}.${CLOSE}.${AFTER}`;

export const APP_BAR_SIMPLE_BEFORE = `${APP_BAR}.${SIMPLE}.${BEFORE}`;
export const APP_BAR_SIMPLE = `${APP_BAR}.${SIMPLE}`;
export const APP_BAR_SIMPLE_AFTER = `${APP_BAR}.${SIMPLE}.${AFTER}`;

export const APP_BAR_LEFT = `${APP_BAR}.${LEFT}`;
export const APP_BAR_LEFT_BEFORE = `${APP_BAR}.${LEFT}.${BEFORE}`;
export const APP_BAR_LEFT_AFTER = `${APP_BAR}.${LEFT}.${AFTER}`;

export const APP_BAR_CENTER = `${APP_BAR}.${CENTER}`;
export const APP_BAR_CENTER_BEFORE = `${APP_BAR}.${CENTER}.${BEFORE}`;
export const APP_BAR_CENTER_AFTER = `${APP_BAR}.${CENTER}.${AFTER}`;

export const APP_BAR_RIGHT = `${APP_BAR}.${RIGHT}`;
export const APP_BAR_RIGHT_BEFORE = `${APP_BAR}.${RIGHT}.${BEFORE}`;
export const APP_BAR_RIGHT_AFTER = `${APP_BAR}.${RIGHT}.${AFTER}`;

export const APP_BAR_BELOW = `${APP_BAR}.${BELOW}`;
export const APP_BAR_BELOW_BEFORE = `${APP_BAR}.${BELOW}.${BEFORE}`;
export const APP_BAR_BELOW_AFTER = `${APP_BAR}.${BELOW}.${AFTER}`;

export const APP_BAR_CART_BUTTON = `${APP_BAR}.${CART_BUTTON}`;
export const APP_BAR_CART_BUTTON_BEFORE = `${APP_BAR}.${CART_BUTTON}.${BEFORE}`;
export const APP_BAR_CART_BUTTON_AFTER = `${APP_BAR}.${CART_BUTTON}.${AFTER}`;

export const APP_BAR_LOGO = `${APP_BAR}.logo`;
export const APP_BAR_LOGO_BEFORE = `${APP_BAR_LOGO}.${BEFORE}`;
export const APP_BAR_LOGO_AFTER = `${APP_BAR_LOGO}.${AFTER}`;

export const APP_BAR_ACTIONS_LEFT = `${APP_BAR}.actions.${LEFT}`;
export const APP_BAR_ACTIONS_LEFT_BEFORE = `${APP_BAR_ACTIONS_LEFT}.${BEFORE}`;
export const APP_BAR_ACTIONS_LEFT_AFTER = `${APP_BAR_ACTIONS_LEFT}.${AFTER}`;

export const APP_BAR_ACTIONS_RIGHT = `${APP_BAR}.actions.${RIGHT}`;
export const APP_BAR_ACTIONS_RIGHT_BEFORE = `${APP_BAR_ACTIONS_RIGHT}.${BEFORE}`;
export const APP_BAR_ACTIONS_RIGHT_AFTER = `${APP_BAR_ACTIONS_RIGHT}.${AFTER}`;

export const APP_BAR_ACTION = `${APP_BAR}.action`;

export const APP_BAR_HEADLINE = `${APP_BAR}.headline`;
export const APP_BAR_HEADLINE_BEFORE = `${APP_BAR_HEADLINE}.${BEFORE}`;
export const APP_BAR_HEADLINE_AFTER = `${APP_BAR_HEADLINE}.${AFTER}`;

export const APP_BAR_CONTENT = `${APP_BAR}.${CONTENT}`;
export const APP_BAR_CONTENT_BEFORE = `${APP_BAR_CONTENT}.${BEFORE}`;
export const APP_BAR_CONTENT_AFTER = `${APP_BAR_CONTENT}.${AFTER}`;

export const APP_SETTINGS_CONTENT = `${APP_SETTINGS}.${CONTENT}`;
export const APP_SETTINGS_CONTENT_BEFORE = `${APP_SETTINGS_CONTENT}.${BEFORE}`;
export const APP_SETTINGS_CONTENT_AFTER = `${APP_SETTINGS_CONTENT}.${AFTER}`;

export const APP_SETTINGS_PUSH = `${APP_SETTINGS}.push`;
export const APP_SETTINGS_PUSH_BEFORE = `${APP_SETTINGS_PUSH}.${BEFORE}`;
export const APP_SETTINGS_PUSH_AFTER = `${APP_SETTINGS_PUSH}.${AFTER}`;

export const APP_SETTINGS_LOCATION = `${APP_SETTINGS}.location`;
export const APP_SETTINGS_LOCATION_BEFORE = `${APP_SETTINGS_LOCATION}.${BEFORE}`;
export const APP_SETTINGS_LOCATION_AFTER = `${APP_SETTINGS_LOCATION}.${AFTER}`;

export const APP_SETTINGS_CAMERA = `${APP_SETTINGS}.camera`;
export const APP_SETTINGS_CAMERA_BEFORE = `${APP_SETTINGS_CAMERA}.${BEFORE}`;
export const APP_SETTINGS_CAMERA_AFTER = `${APP_SETTINGS_CAMERA}.${AFTER}`;

export const APP_SETTINGS_TRACKING = `${APP_SETTINGS}.tracking`;
export const APP_SETTINGS_TRACKING_BEFORE = `${APP_SETTINGS_TRACKING}.${BEFORE}`;
export const APP_SETTINGS_TRACKING_AFTER = `${APP_SETTINGS_TRACKING}.${AFTER}`;
