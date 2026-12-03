import mergeTranslations from '@shopgate/pwa-common/helpers/i18n/mergeTranslations';
import { findThemeFile } from '@shopgate/webpack/lib/themeFile.cjs';
import {
  getBuildFile,
  getBuildLocale,
  type Locale,
  type ThemeFile,
} from '../helpers/locale';
import { getUnavailableTextGroups, resolveTextGroup } from './groups';
import type {
  LocaleTree,
  TextCatalog,
  TextCatalogSources,
  TextKey,
  TextValue,
} from './types';

const PROTECTED_ROOTS = ['formats.', 'supplementalData.', 'countries.'];

/**
 * Flattens a locale object into its string leaves, keyed by dot path. Protected roots and names
 * that contain a dot are left out, since a dot path cannot address them.
 * @param tree The locale object.
 * @param prefix The path of the tree.
 * @param result The map to fill.
 * @returns The texts by key.
 */
const flatten = (
  tree: LocaleTree,
  prefix = '',
  result = new Map<TextKey, TextValue>()
): Map<TextKey, TextValue> => {
  Object.entries(tree).forEach(([name, value]) => {
    const key = `${prefix}${name}`;

    if (name.includes('.')) {
      return;
    }

    if (typeof value === 'string') {
      if (!PROTECTED_ROOTS.some(root => key.startsWith(root))) {
        result.set(key, value);
      }
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      flatten(value, `${key}.`, result);
    }
  });

  return result;
};

/**
 * Takes the extension id from a key of the extension translations, e.g. "@scope/ext/locale/de".
 * @param extensionLocale The key of the extension translations.
 * @returns The extension id, e.g. "@scope/ext".
 */
const getExtensionId = (extensionLocale: string): string =>
  extensionLocale.split('/').slice(0, 2).join('/');

/**
 * Checks whether an extension locale is merged into a theme file, like mergeTranslations does.
 * @param file The theme file, e.g. "de-DE".
 * @param extensionLocale The key of the extension translations, e.g. "ext/locale/de".
 * @returns Whether the extension locale applies to the file.
 */
const localesMatch = (file: ThemeFile, extensionLocale: string): boolean => {
  const [locale] = extensionLocale.split('/').reverse();
  const [language] = file.split('-');

  return locale.toLowerCase() === file.toLowerCase() || locale.toLowerCase() === language;
};

/**
 * Converts a locale into the format of the theme files: "en-gb" → "en-GB".
 * @param locale The normalized locale.
 * @returns The locale in theme file format.
 */
const toThemeFileFormat = (locale: Locale): string => {
  const [language, region] = locale.split('-');

  return region ? `${language}-${region.toUpperCase()}` : language;
};

/**
 * Builds the text catalog for the admin: the merged default texts of every requested locale's
 * theme file, with source, category and group per key.
 * @param locales The requested locales, e.g. ["en-us", "de-de"].
 * @param sources The theme locale files and the extension translations.
 * @returns The text catalog.
 */
export const buildTextCatalog = async (
  locales: Locale[],
  sources: TextCatalogSources
): Promise<TextCatalog> => {
  const { themeFiles, loadThemeLocale, extensionTranslations } = sources;
  const mapping: TextCatalog['locales'] = Object.fromEntries(
    locales.map(locale => [locale, findThemeFile(toThemeFileFormat(locale), themeFiles)])
  );
  const files = Array.from(new Set(Object.values(mapping).map(({ file }) => file)));
  const themeTrees = await Promise.all(files.map(file => loadThemeLocale(file)));

  const merged = new Map<ThemeFile, Map<TextKey, TextValue>>();
  const themeKeys = new Set<TextKey>();
  const extensionsByKey = new Map<TextKey, string[]>();

  files.forEach((file, index) => {
    const themeTree = themeTrees[index];
    const mergedTree = mergeTranslations(themeTree, extensionTranslations, file) as LocaleTree;

    flatten(themeTree).forEach((_, key) => themeKeys.add(key));
    merged.set(file, flatten(mergedTree));

    Object.entries(extensionTranslations)
      .filter(([extensionLocale]) => localesMatch(file, extensionLocale))
      .forEach(([extensionLocale, tree]) => {
        const id = getExtensionId(extensionLocale);

        flatten(tree).forEach((_, key) => {
          const ids = extensionsByKey.get(key) ?? [];

          if (!ids.includes(id)) {
            extensionsByKey.set(key, [...ids, id]);
          }
        });
      });
  });

  /**
   * Collects the merged text of a key from every loaded theme file.
   * @param key The text key.
   * @returns The texts by file, null where the file has no text.
   */
  const getTexts = (key: TextKey) => Object.fromEntries(
    files.map(file => [file, merged.get(file)?.get(key) ?? null])
  );

  const unavailableGroups = getUnavailableTextGroups();
  const entries: TextCatalog['entries'] = {};

  const keys = new Set(Array.from(merged.values()).flatMap(texts => Array.from(texts.keys())));

  keys.forEach((key) => {
    const group = resolveTextGroup(key);

    if (group && unavailableGroups.includes(group)) {
      return;
    }

    const extensionIds = extensionsByKey.get(key) ?? [];
    const [namespace] = key.split('.');
    const isThemeKey = themeKeys.has(key);

    entries[key] = isThemeKey ? {
      category: namespace,
      group,
      source: extensionIds.length > 0 ? {
        type: 'theme',
        changedBy: extensionIds,
      } : { type: 'theme' },
      texts: getTexts(key),
    } : {
      category: `extension:${extensionIds[0]}`,
      group,
      source: {
        type: 'extension',
        id: extensionIds[0],
      },
      texts: getTexts(key),
    };
  });

  return {
    buildLocale: getBuildLocale(),
    buildFile: getBuildFile(),
    locales: mapping,
    unavailableGroups,
    entries,
  };
};
