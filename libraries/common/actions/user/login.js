import { PipelineRequest } from '@shopgate/engage/core/classes';
import {
  EINVALIDCALL,
  ELEGACYSGCONNECT,
  EINCOMPLETELOGIN,
} from '@shopgate/engage/core/constants';
import { getRecaptchaToken } from '@shopgate/engage/core/helpers';
import {
  requestLogin,
  successLogin,
  errorLogin,
  errorLegacyConnectRegister,
} from '../../action-creators/user';
import { SHOPGATE_USER_LOGIN_USER } from '../../constants/Pipelines';
import { DEFAULT_LOGIN_STRATEGY } from '../../constants/user';
import { mutable } from '../../helpers/redux';

/**
 * Login the current user.
 * @param {Object} parameters The login credentials.
 * @param {string} parameters.login The username to login.
 * @param {string} parameters.password The password to login.
 * @param {Object|boolean} [redirect] The redirect params, e.g. `{ location }` of the page to open
 * when logged in. When set to `false` the user stays on the current page.
 * @param {string} [strategy] basic or facebook, amazon, etc
 * @param {string[]} [errorBlacklist] Further error codes the caller handles itself instead of the
 * default error handling.
 * @return {Function} A redux thunk.
 */
function login(parameters, redirect, strategy = DEFAULT_LOGIN_STRATEGY, errorBlacklist = []) {
  return async (dispatch) => {
    dispatch(requestLogin(parameters.login, parameters.password, strategy));

    // Add a reCAPTCHA token to the login request when feature is configured
    const recaptchaToken = await getRecaptchaToken('login', 0);

    const request = new PipelineRequest(SHOPGATE_USER_LOGIN_USER)
      .setTrusted()
      .setErrorBlacklist([
        EINVALIDCALL,
        ELEGACYSGCONNECT,
        EINCOMPLETELOGIN,
        ...errorBlacklist,
      ])
      .setInput({
        strategy,
        parameters: {
          ...parameters,
          ...(recaptchaToken ? { recaptchaToken } : null),
        },
      })
      .dispatch();

    request
      .then((result) => {
        const { success, messages, sessionLifetimeInSeconds } = result;

        if (success) {
          dispatch(successLogin(redirect, strategy, sessionLifetimeInSeconds));
        } else {
          dispatch(errorLogin(messages));
        }
      })
      .catch((error) => {
        const { code } = error;

        if (code === EINVALIDCALL) {
          /**
           * This code is thrown when the login request failed, because the user was already logged
           * in. In that situation the success action can also dispatch to trigger the necessary
           * processes which has to happen after a successful login.
           */
          dispatch(successLogin(redirect, strategy));
        } else if (code === ELEGACYSGCONNECT) {
          /**
           * The app is connected to the shop system via the legacy shopgate connect. Login via
           * the shop system credentials failed and further steps are necessary to login the user.
           */
          dispatch(errorLegacyConnectRegister());
          dispatch(errorLogin([], ELEGACYSGCONNECT));
        } else {
          dispatch(errorLogin([], code));
        }
      });

    return request;
  };
}

/** @mixes {MutableFunction} */
export default mutable(login);
