import get from 'lodash/get';
import set from 'lodash/set';
import cloneDeep from 'lodash/cloneDeep';
import {
  getTranslator,
  getPriceFormatter,
  getDateFormatter,
  getTimeFormatter,
  getNumberFormatter,
} from '@shopgate/pwa-common/helpers/i18n';
import { clearMessageCache } from '@shopgate/pwa-common/helpers/i18n/messageCache';
import { logger } from '@shopgate/pwa-core/helpers';
import { isProtectedTextKey, isValidTextOverride } from '@shopgate/engage/i18n/helpers/validation';

/**
 * @typedef {Object} I18nHelpers
 * @property {Function} init - Inits locales.
 * @property {Function} text - Text translator.
 * @property {Function} textWithDefault - Text translator with default supplier.
 * @property {Function} price - Price translator.
 * @property {Function} date - Date translator.
 * @property {Function} time - Time translator.
 * @property {Function} number - Number translator
 * @property {Function} getSupplementalData - Get Supplemental Data
 * @property {Function} getPath - Get locale data by path
 * @property {Function} has - Check whether a translation key resolves to a value
 * @property {Function} getLang - Get locale lang code, eg de-DE
 * @property {Function} setOverrides - Replaces the text overrides, returns the rejected keys
 * @property {Function} subscribe - Registers a listener for new overrides, returns the unsubscribe
 * @property {number} revision - Increases with every setOverrides call
 */

/**
 * I18n helpers.
 * @returns {I18nHelpers}
 */
const I18n = () => {
  let didInit = false;
  const listeners = new Set();
  /**
   * Function that throws when called. Used in a default instance of i18n to notify developer
   * when the module is used without initialization.
   */
  const notReadyCb = () => {
    logger.error('i18n is not yet ready. Please postpone translations until App is bootstrapped.');
  };

  return {
    init({ locales, lang, currencyLocale = null }) {
      if (didInit) {
        logger.warn('Looks like i18n locales are already initialized. Changing locales now may lead to inconsistent translations.');
      }
      didInit = true;

      this.baseLocales = locales;
      this.text = getTranslator(locales, lang);
      this.textWithDefault = (key, defaultText) => {
        const text = this.text(key);
        return text === key ? defaultText : text;
      };
      this.price = getPriceFormatter(currencyLocale || lang);
      this.date = getDateFormatter(lang);
      this.time = getTimeFormatter(lang);
      this.number = getNumberFormatter(lang);
      this.getSupplementalData = () => locales.supplementalData || {};
      this.getPath = path => get(locales, path);
      this.has = path => this.getPath(path) !== undefined;
      this.getLang = () => lang;
      // If component decides to act accordingly this information should be exposed.
      this.ready = true;
    },
    /**
     * Replaces the overrides of the built-in texts. Every call starts from the built-in texts, so
     * a key that is left out shows its default again.
     * @param {Object<string, string>} overrides Texts by key, e.g. { 'cart.title': 'Basket' }.
     * @returns {string[]} The keys that were rejected and keep their default.
     */
    setOverrides(overrides = {}) {
      const locales = cloneDeep(this.baseLocales);
      const invalidKeys = [];

      Object.entries(overrides).forEach(([key, text]) => {
        if (
          isProtectedTextKey(key)
          || !isValidTextOverride(key, text, get(this.baseLocales, key))
        ) {
          invalidKeys.push(key);
          return;
        }

        set(locales, key, text);
      });

      clearMessageCache();
      this.text = getTranslator(locales, this.getLang());
      this.getPath = path => get(locales, path);
      this.revision += 1;
      Array.from(listeners).forEach(listener => listener());

      return invalidKeys;
    },
    /**
     * Registers a listener that is called after every setOverrides call.
     * @param {Function} listener The listener.
     * @returns {Function} Removes the listener again.
     */
    subscribe(listener) {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    revision: 0,
    text: notReadyCb,
    textWithDefault: notReadyCb,
    price: notReadyCb,
    date: notReadyCb,
    time: notReadyCb,
    number: notReadyCb,
    getSupplementalData: notReadyCb,
    getPath: notReadyCb,
    has: notReadyCb,
    getLang: notReadyCb,
    ready: false,
  };
};

/**
 * @type {I18nHelpers}
 */
export const i18n = I18n();

/**
 * Return order of week days, based on firstDay of week locale settings
 * @returns {string[]}
 */
export const getWeekDaysOrder = () => {
  const { weekData: { firstDay = 'sun' } = {} } = i18n.getSupplementalData();
  const days = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const dayIndex = days.findIndex(d => d === firstDay);

  return days.slice(dayIndex).concat(days.slice(0, dayIndex));
};
