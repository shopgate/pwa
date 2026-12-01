import { closeInAppBrowser } from '@shopgate/pwa-core';
import { isAndroid } from '../../selectors/client';
import handleLink from './handleLink';

/**
 * Closes the in-app browser and opens the target of an intercepted external navigation.
 * @param {Object} [payload={}] The event payload.
 * @param {string} payload.path The target to open.
 * @return {Function} A redux thunk.
 */
export default function handleExternalNavigation({ path } = {}) {
  return (dispatch, getState) => {
    closeInAppBrowser(isAndroid(getState()));
    dispatch(handleLink({ link: path }));
  };
}
