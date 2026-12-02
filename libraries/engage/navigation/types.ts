import type { NavigationActionSettings } from '@shopgate/engage/settings/types/appSettings';

export type { NavigationActionSettings };

/**
 * Locale of the admin, lower case language and region.
 * Known locales are suggested; others are allowed.
 */
export type AdminLocale = 'en-us' | 'de-de' | (string & Record<never, never>);

/**
 * A header or tab bar action, resolved for the current page.
 */
export interface ResolvedNavigationAction {
  /** Whether the action can run on the current page. Unavailable actions are not rendered. */
  available: boolean;
  /**
   * Name of an icon, shown in the header button while neither the merchant nor `appBar` gives one.
   * Tabs use `tabBar.icon` instead.
   */
  icon: string;
  /**
   * I18n key or plain text, the accessible name of the header button, which shows only an icon.
   * Tabs prefer `tabBar.label`. Extension buttons fall back as `getExtensionButtonLabel` says.
   */
  label: string;
  onClick: () => void;
  /** Number shown in a badge on the icon. */
  badgeCount?: number;
  /**
   * Whether the badge shows the number. Default `true`; `false` shows a dot without a number,
   * as long as `badgeCount` is above 0.
   */
  badgeShowCount?: boolean;
  /**
   * Counts above this are shown as `{badgeMax}+`.
   * Default 99.
   */
  badgeMax?: number;
  /**
   * Accessible name while the badge is shown: translated text with the count, not an i18n key.
   * Default: the text of the button or tab and the count, or only that text in dot mode.
   */
  badgeLabel?: string;
  /**
   * Whether the current page belongs to the action. Tabs highlight it.
   */
  isActive?: boolean;
}

/**
 * A hook that resolves one action. Registered by the core or by extensions.
 */
export type NavigationActionHook = (settings: NavigationActionSettings) => ResolvedNavigationAction;

/**
 * Details of an action for one placement, e.g. the tab bar.
 */
export interface NavigationPlacementMeta {
  /**
   * I18n key or plain text; names the item of the placement (the tab, or the header button while
   * the hook's `label` is empty) and the admin entry while no `adminLabel` fits.
   */
  label?: string;
  /**
   * Name of an icon, the default of the tab or header button in the app and the admin.
   */
  icon: string;
  /**
   * Labels by admin locale (`en-us`, `de-de`; always set `en-us`), untranslated. The admin uses
   * its locale, `en-us`, `label`. The app uses them while the hook's and this `label` are empty.
   */
  adminLabel?: Partial<Record<AdminLocale, string>>;
}

/**
 * Details of a registered action beyond the hook. Each placement offers the action to merchants
 * for that place in the navigation; without it, the admin doesn't list the action there.
 */
export interface NavigationActionMeta {
  /**
   * Makes the action a tab bar item. While its `label` is empty, the tab shows the hook's `label`,
   * else `adminLabel` (shop language, `en-us`), else the name.
   */
  tabBar?: NavigationPlacementMeta & { label: string };
  /**
   * Offers the action for the header buttons, which show only an icon. The button is named by the
   * hook's `label`, else this `label` or `adminLabel`, else those of `tabBar`, else the name.
   */
  appBar?: NavigationPlacementMeta;
}

/**
 * A place in the navigation that merchants can add extension actions to, e.g. the tab bar or the
 * header buttons.
 */
export type NavigationPlacement = keyof NavigationActionMeta;

/**
 * An extension action that merchants can add to a placement.
 */
export interface NavigationCatalogItem {
  /**
   * The name the action is registered under.
   */
  action: string;
  /**
   * The text from `getExtensionActionLabel`, without the hook's `label`. The admin shows it when
   * no `adminLabel` fits.
   */
  label: string;
  /**
   * The `icon` of the placement, the default icon of the item.
   */
  icon: string;
  /**
   * Admin-only labels by admin locale, passed on untranslated. Missing when the action has none;
   * the admin uses its locale, then `en-us`, then `label`.
   */
  adminLabel?: Partial<Record<AdminLocale, string>>;
}

/**
 * What the admin needs to configure one placement.
 */
export interface NavigationCatalogSection {
  /**
   * The items the app renders while the merchant configured none. Only the tab bar has them.
   */
  defaultItems?: NavigationActionSettings[];
  /**
   * Registered extension actions that can be added to the placement, in registration order.
   */
  extensionItems: NavigationCatalogItem[];
}

/**
 * What the admin needs to configure the navigation, reported by the preview: a section per
 * placement.
 */
export type NavigationCatalog = Record<NavigationPlacement, NavigationCatalogSection> & {
  tabBar: Required<NavigationCatalogSection>;
};
