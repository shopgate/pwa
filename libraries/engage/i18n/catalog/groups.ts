import { hasNewServices } from '@shopgate/engage/core/helpers/environment';
import type { TextGroup, TextKey } from './types';

/**
 * Keys of features only some shops have. Keys end with ".*" to match a prefix.
 */
interface TextGroupDefinition {
  /**
   * Top-level namespaces whose keys belong to the group.
   */
  namespaces: string[];
  /**
   * Single keys of other namespaces that belong to the group, exact or as "prefix.*".
   */
  keys: string[];
  /**
   * Whether this build can show the feature at all. Unavailable groups are left out.
   */
  isAvailable: () => boolean;
}

export const TEXT_GROUPS: Record<TextGroup, TextGroupDefinition> = {
  checkout: {
    namespaces: ['checkout', 'order', 'order_details', 'orders'],
    keys: [
      'titles.checkout',
      'titles.checkout_confirmation',
      'titles.checkout_change_billing',
      'titles.checkout_addresses_shipping',
      'titles.checkout_addresses_billing',
      'titles.checkout_addresses_add_shipping',
      'titles.checkout_addresses_add_billing',
      'titles.checkout_addresses_edit_shipping',
      'titles.checkout_addresses_edit_billing',
      'titles.order_history',
      'titles.order_details',
    ],
    isAvailable: hasNewServices,
  },
  account: {
    namespaces: ['account', 'registration'],
    keys: [
      'checkout.pickup_contact.form.*',
      'checkout.billing.save',
      'checkout.continue',
      'checkout.continue_payment',
      'titles.register',
      'titles.profile',
      'titles.your_account',
      'titles.your_account_contact',
    ],
    isAvailable: hasNewServices,
  },
  locations: {
    namespaces: ['locations', 'location'],
    keys: ['titles.store_finder', 'titles.store_details'],
    isAvailable: hasNewServices,
  },
};

/**
 * Keys that render for every shop although their namespace belongs to a group. A new key like that
 * needs an entry here, otherwise shops without the feature can't edit it.
 */
export const UNGROUPED_KEYS: TextKey[] = ['checkout.summary.headline'];

const groupNames = Object.keys(TEXT_GROUPS) as TextGroup[];

/**
 * Checks whether a group key pattern covers a key.
 * @param pattern A key, or a prefix ending with ".*".
 * @param key The text key.
 * @returns Whether the pattern covers the key.
 */
const matchesKey = (pattern: string, key: TextKey): boolean => (
  pattern.endsWith('.*') ? key.startsWith(pattern.slice(0, -1)) : pattern === key
);

/**
 * Resolves the group of a key: UNGROUPED_KEYS, then the keys of a group, then its namespaces.
 * @param key The text key.
 * @returns The group, or null when the key belongs to no group.
 */
export const resolveTextGroup = (key: TextKey): TextGroup | null => {
  if (UNGROUPED_KEYS.includes(key)) {
    return null;
  }

  const [namespace] = key.split('.');

  return groupNames.find(group => TEXT_GROUPS[group].keys.some(pattern => matchesKey(pattern, key)))
    ?? groupNames.find(group => TEXT_GROUPS[group].namespaces.includes(namespace))
    ?? null;
};

/**
 * Lists the groups this build can't show.
 * @returns The unavailable groups.
 */
export const getUnavailableTextGroups = (): TextGroup[] =>
  groupNames.filter(group => !TEXT_GROUPS[group].isAvailable());
