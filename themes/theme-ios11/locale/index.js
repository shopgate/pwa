import extensionTranslations from 'Extensions/translations';
import mergeTranslations from '@shopgate/pwa-common/helpers/i18n/mergeTranslations';

// eslint-disable-next-line import/no-dynamic-require
const themeTranslations = require(`./${process.env.LOCALE_FILE}.json`);
// eslint-disable-next-line import/no-dynamic-require
themeTranslations.countries = require(`@shopgate/engage/i18n/locale/${process.env.LOCALE_FILE_LOWER_CASE}/countries.json`);

const themeLocales = import.meta.webpackContext('./', {
  recursive: false,
  regExp: /^\.\/[a-z]{2}-[a-z]{2}\.json$/i,
  mode: 'lazy',
  chunkName: 'locale-[request]',
});

export const themeFiles = themeLocales.keys().map(key => key.slice(2, -'.json'.length));

/**
 * Loads a theme locale file as a lazy chunk, without extension translations.
 * @param {string} file The theme file, e.g. "de-DE".
 * @returns {Promise<Object>}
 */
export const loadThemeLocale = file => themeLocales(`./${file}.json`);

export { extensionTranslations };

export default mergeTranslations(themeTranslations, extensionTranslations);
