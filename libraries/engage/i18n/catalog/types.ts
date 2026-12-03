import type { Locale, ThemeFile } from '../helpers/locale';

/**
 * Dot path into the merged locales, e.g. "cart.allow_substitution".
 */
export type TextKey = string;

/**
 * ICU message as intl-messageformat parses it.
 */
export type TextValue = string;

/**
 * Nested locale object of a theme file or an extension.
 */
export interface LocaleTree {
  [key: string]: string | LocaleTree;
}

/**
 * Feature group of a text that only some shops have.
 */
export type TextGroup = 'checkout' | 'account' | 'locations';

/**
 * How a requested locale was mapped to a theme file.
 */
export type ThemeFileMatch = 'exact' | 'language' | 'default';

/**
 * Where the default text of a key comes from.
 */
export type TextCatalogSource =
  | {
    /**
     * The theme has the key.
     */
    type: 'theme';
    /**
     * Ids of the extensions that override the theme text.
     */
    changedBy?: string[];
  }
  | {
    /**
     * Only an extension has the key.
     */
    type: 'extension';
    /**
     * Id of the extension, e.g. "@shopgate/ext-gift-wrapping".
     */
    id: string;
  };

/**
 * One text of the catalog.
 */
export interface TextCatalogEntry {
  /**
   * Top-level namespace, or "extension:<extension id>" for extension-only keys.
   */
  category: string;
  /**
   * Feature group of the key, null when every shop shows it.
   */
  group: TextGroup | null;
  /**
   * Where the default text comes from.
   */
  source: TextCatalogSource;
  /**
   * Default text per theme file, null when the file has no text.
   */
  texts: Record<ThemeFile, TextValue | null>;
}

/**
 * Payload of the textCatalog message: the default texts of the requested locales.
 */
export interface TextCatalog {
  /**
   * The normalized locale the app was built for, e.g. "en-gb".
   */
  buildLocale: Locale;
  /**
   * The theme locale file the app runs on, e.g. "en-US".
   */
  buildFile: ThemeFile;
  /**
   * Every requested locale and the theme file an app built for it would use.
   */
  locales: Record<Locale, {
    /**
     * The theme file of the locale.
     */
    file: ThemeFile;
    /**
     * How the locale was mapped to the file.
     */
    match: ThemeFileMatch;
  }>;
  /**
   * Groups this build can't show. Their keys are left out of the entries.
   */
  unavailableGroups: TextGroup[];
  /**
   * The texts, keyed by text key.
   */
  entries: Record<TextKey, TextCatalogEntry>;
}

/**
 * What the theme hands to the catalog: its locale files and the extension translations.
 */
export interface TextCatalogSources {
  /**
   * Theme locale files of the build, e.g. ["de-DE", "en-US"].
   */
  themeFiles: ThemeFile[];
  /**
   * Loads one theme locale file without extension translations.
   */
  loadThemeLocale: (file: ThemeFile) => Promise<LocaleTree>;
  /**
   * Extension translations keyed by "<extension id>/locale/<locale>".
   */
  extensionTranslations: Record<string, LocaleTree>;
}
