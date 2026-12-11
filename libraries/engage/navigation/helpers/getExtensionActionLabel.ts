import { i18n } from '@shopgate/engage/core/helpers/i18n';
import { hasText } from './hasText';
import { isObjectRecord } from './isObjectRecord';

const FALLBACK_ADMIN_LOCALE = 'en-us';

/**
 * Picks the admin label of a locale, comparing the keys case-insensitively.
 * @param adminLabel The admin labels of the action.
 * @param locale The locale in lower case.
 * @returns The admin label, if one with text exists.
 */
export const pickAdminLabel = (
  adminLabel: Record<string, unknown>,
  locale: string
): string | undefined => {
  const entry = Object.entries(adminLabel).find((candidate): candidate is [string, string] => (
    candidate[0].toLowerCase() === locale && hasText(candidate[1])
  ));

  return entry?.[1];
};

/**
 * Picks the `adminLabel` of the shop language, else of `en-us`.
 * @param adminLabel The labels by admin locale.
 * @returns The admin label, if one with text fits.
 */
const getAdminLabel = (adminLabel: unknown): string | undefined => {
  if (!isObjectRecord(adminLabel)) {
    return undefined;
  }

  const lang: unknown = i18n.getLang();

  return (hasText(lang) ? pickAdminLabel(adminLabel, lang.toLowerCase()) : undefined)
    ?? pickAdminLabel(adminLabel, FALLBACK_ADMIN_LOCALE);
};

/**
 * Translates the first of the labels that has text, else falls back to the admin label or name.
 * @param action The name the action is registered under.
 * @param labels The labels in the order they are tried, i18n keys or plain text.
 * @param adminLabel The labels by admin locale.
 * @returns The text to show.
 */
const resolveLabel = (action: string, labels: unknown[], adminLabel: unknown): string => {
  const label = labels.find(hasText);

  return label ? i18n.text(label) : getAdminLabel(adminLabel) ?? action;
};

/**
 * Resolves the text of an extension action's tab and admin item: the placement `label`, the hook's
 * `label`, the `adminLabel` of the shop language or `en-us`, else the action name.
 * @param action The name the action is registered under.
 * @param placementMeta The details the action was registered with for the placement.
 * @param placementMeta.label The label of the placement, an i18n key or plain text.
 * @param placementMeta.adminLabel The labels by admin locale.
 * @param actionLabel The label of the resolved action. Only known while rendering.
 * @returns The text to show.
 */
export const getExtensionActionLabel = (
  action: string,
  { label, adminLabel }: { label?: unknown; adminLabel?: unknown },
  actionLabel?: unknown
): string => resolveLabel(action, [label, actionLabel], adminLabel);

/**
 * Resolves the text of an extension action's header button: the hook's `label`, else placement by
 * placement its `label` or fitting `adminLabel` (shop language or `en-us`), else the action name.
 * @param action The name the action is registered under.
 * @param actionLabel The label of the resolved action.
 * @param placementMetas The placement details of the action in order, e.g. `appBar`, `tabBar`.
 * @returns The text to show.
 */
export const getExtensionButtonLabel = (
  action: string,
  actionLabel: unknown,
  ...placementMetas: Array<{ label?: unknown; adminLabel?: unknown } | undefined>
): string => {
  if (hasText(actionLabel)) {
    return i18n.text(actionLabel);
  }

  return placementMetas
    .map(meta => (hasText(meta?.label) ? i18n.text(meta.label) : getAdminLabel(meta?.adminLabel)))
    .find(hasText) ?? action;
};
