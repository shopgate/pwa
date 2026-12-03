/**
 * A hash-based cache for instances of IntlMessageFormat.
 * @type {Object}
 */
const messageCache = {};

/**
 * Removes all cached instances, so texts that changed at runtime are formatted anew.
 */
export const clearMessageCache = () => {
  Object.keys(messageCache).forEach((hash) => {
    delete messageCache[hash];
  });
};

export default messageCache;
