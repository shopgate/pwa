const DEFAULT_THEME_FILE = 'en-US';

/**
 * @typedef {'exact' | 'language' | 'default'} ThemeFileMatch
 */

/**
 * Picks the theme locale file that an app built for a locale runs on: the file of the locale, else
 * the first file of the same language, else en-US, else the first available file.
 * @param {string} locale The locale in the format of the theme files, e.g. "en-GB".
 * @param {string[]} files The available theme files, e.g. ["de-DE", "en-US"].
 * @returns {{ file: string, match: ThemeFileMatch }} The file and how it was found.
 */
const findThemeFile = (locale, files) => {
  if (files.includes(locale)) {
    return {
      file: locale,
      match: 'exact',
    };
  }

  const [language] = locale.split('-');
  const languageFile = files.find(file => file.startsWith(language));

  if (languageFile) {
    return {
      file: languageFile,
      match: 'language',
    };
  }

  return {
    file: files.includes(DEFAULT_THEME_FILE) ? DEFAULT_THEME_FILE : files[0],
    match: 'default',
  };
};

module.exports = {
  DEFAULT_THEME_FILE,
  findThemeFile,
};
