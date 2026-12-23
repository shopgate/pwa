import appConfig from '@shopgate/pwa-common/helpers/config';
import showModal from '@shopgate/pwa-common/actions/modal/showModal';
import { historyPush } from '@shopgate/pwa-common/actions/router';

/**
 * Opens the shop's page to reset the password, or tells the user to use the website when the
 * shop has none.
 * @param {string} [email] The email address to prefill on the page.
 * @returns {Function} A redux thunk.
 */
export const openForgotPassword = email => (dispatch) => {
  if (appConfig.forgotPasswordUrl) {
    dispatch(historyPush({
      pathname: appConfig.forgotPasswordUrl,
      state: { email },
    }));
    return;
  }

  dispatch(showModal({
    confirm: 'modal.ok',
    dismiss: null,
    title: null,
    message: 'login.forgot_password_popup',
  }));
};
