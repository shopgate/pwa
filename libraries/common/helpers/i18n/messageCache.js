/**
 * A hash-based cache for instances of IntlMessageFormat.
 * @type {Object}
 */
const messageCache = {};

/**
 * Removes all cached instances, so texts replaced by i18n.setOverrides are formatted anew.
 */
export const clearMessageCache = () => {
  Object.keys(messageCache).forEach((hash) => {
    delete messageCache[hash];
  });
};

export default messageCache;
