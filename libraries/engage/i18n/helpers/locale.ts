/**
 * Shop locale in lower case with "-" separator, e.g. "en-gb".
 */
export type Locale = string;

/**
 * Name of a theme locale file, e.g. "en-US".
 */
export type ThemeFile = string;

/**
 * Normalizes a locale to the format used between admin and app: "en_GB", "en-GB" → "en-gb".
 * @param value The locale to normalize.
 * @returns The normalized locale.
 */
export const normalizeLocale = (value: string): Locale =>
  value.trim().replace('_', '-').toLowerCase();

/**
 * The full locale the app was built for, e.g. "en-gb" for an app that runs on the en-US file.
 * @returns The normalized build locale.
 */
export const getBuildLocale = (): Locale => normalizeLocale(process.env.LOCALE || '');

/**
 * The theme locale file the app was built with, e.g. "en-US".
 * @returns The theme file name.
 */
export const getBuildFile = (): ThemeFile => process.env.LOCALE_FILE || 'en-US';
