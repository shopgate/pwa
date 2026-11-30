import { isDev, logger } from '@shopgate/engage/core/helpers';
import { CORE_NAVIGATION_ACTIONS } from './actions';
import { DEFAULT_TAB_BAR_ITEMS, NAVIGATION_PLACEMENTS } from './constants';
import { getExtensionActionLabel, pickAdminLabel } from './helpers/getExtensionActionLabel';
import { hasText } from './helpers/hasText';
import { isObjectRecord } from './helpers/isObjectRecord';
import type {
  NavigationActionHook,
  NavigationActionMeta,
  NavigationCatalog,
  NavigationCatalogItem,
  NavigationCatalogSection,
  NavigationPlacement,
} from './types';

const actions = new Map<string, {
  useAction: NavigationActionHook;
  meta?: NavigationActionMeta;
}>();

/**
 * Warns in development about placement details that are no plain object or lack a string icon, or
 * a string label where one is needed: the tab bar always, other placements only when they set one.
 * Other placements without a label or an `en-us` admin label get a warning as well.
 * @param name The name the action is registered under.
 * @param meta The details the action is registered with.
 */
const warnInvalidPlacementMeta = (name: string, meta: NavigationActionMeta | undefined) => {
  if (!isDev) {
    return;
  }

  NAVIGATION_PLACEMENTS.forEach((placement) => {
    const placementMeta: unknown = meta?.[placement];

    if (placementMeta === undefined || placementMeta === null) {
      return;
    }

    if (!isObjectRecord(placementMeta)) {
      logger.warn(`registerNavigationAction: "${name}" has ${placement} details that are no plain object, so merchants can't add it there`);
      return;
    }

    const { label, icon, adminLabel } = placementMeta;

    if (typeof label !== 'string' && (placement === 'tabBar' || label !== undefined)) {
      logger.warn(`registerNavigationAction: "${name}" has no string ${placement}.label, so the app and the admin show a fallback text`);
    }

    if (
      placement !== 'tabBar'
      && !hasText(label)
      && !(isObjectRecord(adminLabel) && pickAdminLabel(adminLabel, 'en-us'))
    ) {
      logger.warn(`registerNavigationAction: "${name}" has neither ${placement}.label nor ${placement}.adminLabel['en-us'], so the admin shows the action name`);
    }

    if (typeof icon !== 'string') {
      logger.warn(`registerNavigationAction: "${name}" has no string ${placement}.icon, so the app falls back to the icon of the action`);
    }
  });
};

/**
 * Registers an action that header buttons and tab bar entries can run. An action registered under
 * the name of a core action replaces it in header buttons and the scanner button of the search
 * field; core tabs stay as they are. A registered action never adds itself to the tab bar or a
 * header button, the merchant adds it. Register it in an `appWillStart$` subscriber, before the app
 * renders: the tab bar drops configured items of actions registered later.
 * @param name The name the action is configured with.
 * @param useAction Hook that resolves the action for the current page.
 * @param meta Details of the action. Each placement offers it to merchants there, independently:
 * `tabBar` makes it a tab bar item, labelled by `getExtensionActionLabel` and shown with
 * `tabBar.icon` instead of the hook's `icon`; `appBar` offers it for the header buttons, shown with
 * `appBar.icon` while the merchant picked none. Variants of an action are separate registrations.
 */
export const registerNavigationAction = (
  name: string,
  useAction: NavigationActionHook,
  meta?: NavigationActionMeta
) => {
  warnInvalidPlacementMeta(name, meta);
  actions.set(name, {
    useAction,
    meta,
  });
};

/**
 * Looks up an action. A registered action wins over the core action of the same name.
 * @param name The configured name of the action.
 * @returns The hook of the action, if there is one.
 */
export const getNavigationAction = (name: string): NavigationActionHook | undefined =>
  actions.get(name)?.useAction ?? CORE_NAVIGATION_ACTIONS[name];

/**
 * Looks up the details of a placement for an extension action that merchants can add to it.
 * @param name The configured name of the action.
 * @param placement The placement, e.g. `tabBar` or `appBar`.
 * @returns The details of the placement, unless the action is a core action or has no plain
 * details object for it. A missing or empty label doesn't matter.
 */
export const getExtensionActionMeta = <P extends NavigationPlacement>(
  name: string,
  placement: P
): NavigationActionMeta[P] | undefined => {
  if (CORE_NAVIGATION_ACTIONS[name]) {
    return undefined;
  }

  const placementMeta = actions.get(name)?.meta?.[placement];

  return isObjectRecord(placementMeta) ? placementMeta : undefined;
};

/**
 * Checks whether an action is an extension action that merchants can add to a placement.
 * @param name The configured name of the action.
 * @param placement The placement, e.g. `tabBar`.
 * @returns Whether the action is no core action and was registered with a plain details object
 * for the placement, with or without a label.
 */
export const isExtensionActionFor = (name: string, placement: NavigationPlacement): boolean => (
  !!getExtensionActionMeta(name, placement)
);

/**
 * Copies the admin labels of a placement, keeping only entries with a string key and a string value.
 * @param adminLabel The admin labels the action was registered with.
 * @returns A new map with the valid entries, or `undefined` when none remain.
 */
const copyAdminLabel = (adminLabel: unknown): Record<string, string> | undefined => {
  if (!isObjectRecord(adminLabel)) {
    return undefined;
  }

  const entries = Object.entries(adminLabel)
    .filter((entry): entry is [string, string] => typeof entry[1] === 'string');

  return entries.length ? Object.fromEntries(entries) : undefined;
};

/**
 * Lists the registered extension actions that merchants can add to a placement, labelled by
 * `getExtensionActionLabel` without the hook's `label`, which only rendering resolves.
 * @param placement The placement, e.g. `tabBar`.
 * @returns The catalog items of the actions.
 */
const getExtensionCatalogItems = (placement: NavigationPlacement): NavigationCatalogItem[] => (
  Array.from(actions.keys()).flatMap((action) => {
    const placementMeta = getExtensionActionMeta(action, placement);

    if (!placementMeta) {
      return [];
    }

    const adminLabel = copyAdminLabel(placementMeta.adminLabel);

    return [{
      action,
      label: getExtensionActionLabel(action, {
        label: placementMeta.label,
        adminLabel,
      }),
      icon: typeof placementMeta.icon === 'string' ? placementMeta.icon : '',
      ...(adminLabel && { adminLabel }),
    }];
  })
);

/**
 * Creates the catalog of the navigation, for the admin preview: per placement the registered
 * extension actions that merchants can add there, and for the tab bar its default items.
 * @returns The navigation catalog.
 */
export const getNavigationCatalog = (): NavigationCatalog => {
  const sections = Object.fromEntries(NAVIGATION_PLACEMENTS.map(placement => [
    placement,
    { extensionItems: getExtensionCatalogItems(placement) },
  ])) as Record<NavigationPlacement, NavigationCatalogSection>;

  return {
    ...sections,
    tabBar: {
      ...sections.tabBar,
      defaultItems: DEFAULT_TAB_BAR_ITEMS.map(item => ({ ...item })),
    },
  };
};
