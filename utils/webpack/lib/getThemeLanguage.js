const chalk = require('chalk');
const fs = require('fs');
const { findThemeFile } = require('./themeFile.cjs');
const logger = require('./logger');
const i18n = require('./i18n');
const convertLanguageToISO = require('./convertLanguageToISO');

const t = i18n(__filename);

/**
 * Find all language files of a single theme.
 * @param {string} themePath The path of a theme
 * @return {Array}
 */
function findThemeLanguages(themePath) {
  const localeRegex = /^[a-z]{2}-[a-z]{2}.json/i;
  const localeFolder = `${themePath}/locale`;
  let languages = [];

  if (fs.existsSync(localeFolder)) {
    const files = fs.readdirSync(localeFolder);
    // Collect the languages from the folder
    languages = files.reduce((matches, file) => {
      if (localeRegex.test(file)) {
        matches.push(file.substr(0, file.length - 5));
      }

      return matches;
    }, []);
  }

  return languages;
}

/**
 * Determines a language for a theme. It considers the language files which are located within
 * the locale folder of the theme that is about to be compiled. If a valid language can't be
 * determined, it will fallback to a default one or the first available.
 * @param {string} themePath The path of a theme
 * @param {string} locale A locale which is used to pick a language from the available languages
 * @return {string}
 */
module.exports = function getThemeLanguage(themePath, locale) {
  const needle = convertLanguageToISO(locale);
  const { file: language } = findThemeFile(needle, findThemeLanguages(themePath));

  logger.log(`  ${t('THEME_LANGUAGE_SET_TO', {
    fileLocale: chalk.bold.green(language),
    guruLocale: chalk.bold.blue(needle),
  })}`);

  return language;
};
