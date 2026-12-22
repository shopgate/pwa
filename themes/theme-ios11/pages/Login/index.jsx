import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import PropTypes from 'prop-types';
import { useDispatch } from 'react-redux';
import { router } from '@virtuous/conductor';
import { EINVALIDCREDENTIALS } from '@shopgate/engage/core/constants';
import { LoadingContext } from '@shopgate/pwa-common/providers/';
import showModal from '@shopgate/pwa-common/actions/modal/showModal';
import { MODAL_PIPELINE_ERROR } from '@shopgate/pwa-common/constants/ModalTypes';
import { getDisplayErrorMessage } from '@shopgate/pwa-common/subscriptions/helpers/pipeline';
import {
  LOGIN_PATH,
  REGISTER_PATH,
  CHECKOUT_PATH,
} from '@shopgate/pwa-common/constants/RoutePaths';
import {
  View, I18n, Link, Portal, SurroundPortals, TextField,
  PersonIcon, LockIcon, VisibilityIcon, VisibilityOffIcon, Typography,
} from '@shopgate/engage/components';
import { Button } from '@shopgate/engage/components/v2';
import { validate, i18n, useRoute } from '@shopgate/engage/core';
import { makeStyles } from '@shopgate/engage/styles';
import { RouteContext } from '@shopgate/pwa-common/context';
import {
  PAGE_LOGIN_BEFORE,
  PAGE_LOGIN,
  PAGE_LOGIN_AFTER,
  PAGE_LOGIN_REGISTER_LINK_BEFORE,
  PAGE_LOGIN_REGISTER_LINK,
  PAGE_LOGIN_REGISTER_LINK_AFTER,
  PAGE_LOGIN_FORM_BEFORE,
  PAGE_LOGIN_FORM,
  PAGE_LOGIN_FORM_AFTER,
  PAGE_LOGIN_FORM_SUBMIT,
} from '@shopgate/pwa-common/constants/Portals';
import { CloseBar } from 'Components/AppBar/presets';
import connect from './connector';
import { openForgotPassword } from './actions';
import ForgotPassword from './components/ForgotPassword';

const defaultFormState = {
  login: '',
  password: '',
  loginError: '',
  passwordError: '',
  showErrors: false,
  isPasswordVisible: false,
};

const loginConstraints = {
  login: {
    presence: {
      message: 'validation.required',
      allowEmpty: false,
    },
    email: {
      message: 'validation.email',
    },
  },
};

const passwordConstraints = {
  password: {
    presence: {
      message: 'validation.required',
      allowEmpty: false,
    },
    length: {
      minimum: 3,
    },
  },
};

const useStyles = makeStyles()(theme => ({
  container: {
    flexGrow: 1,
    padding: theme.spacing(3, 2),
  },
  subline: {
    marginBottom: theme.spacing(3),
    marginTop: 4,
  },
  form: {
    paddingTop: theme.spacing(3),
    '--form-element-left-offset': '30px',
  },
  input: {
    width: '100%',
    ' .simpleInput': {
      color: theme.palette.text.primary,
    },
  },
  forgotWrapper: {
    marginTop: theme.spacing(-2),
    marginBottom: theme.spacing(2),
  },
  buttonWrapper: {
    paddingTop: theme.spacing(4),
    paddingBottom: theme.spacing(3),
  },

  noAccount: {
    marginRight: theme.spacing(0.5),
  },
  signup: {
    display: 'inline-block',
    color: theme.palette.primary.main,
    width: 'auto',
    margin: '-.35em 0 -.35em -.35em',
    padding: '.35em',
  },
  icon: {
    color: theme.palette.text.secondary,
    width: '24px',
    height: '24px',
  },
  iconLeft: {
    marginRight: theme.spacing(0.5),
  },
  iconRight: {
    marginLeft: theme.spacing(0.5),
  },
  toggleButton: {
    padding: '4px',
    margin: '-4px 0',
  },
}));

/**
 * iOS login view.
 * @param {Object} props Props.
 * @returns {JSX.Element}
 */
const Login = ({
  login: loginAction,
  visible,
  isDisabled,
  isLoading,
  redirect,
  validate: validateProp,
}) => {
  const { classes, cx } = useStyles();
  const dispatch = useDispatch();
  const { id: routeId, state: routeState } = useRoute();
  const [state, setState] = useState({
    ...defaultFormState,
    login: routeState.email || '',
  });
  const userFieldRef = useRef(null);
  const passwordFieldRef = useRef(null);
  const prevVisibleRef = useRef(visible);
  const failedLoginsRef = useRef(0);

  useEffect(() => {
    if (prevVisibleRef.current && !visible) {
      setState(defaultFormState);
      failedLoginsRef.current = 0;
    }
    prevVisibleRef.current = visible;
  }, [visible]);

  const setUserFieldRef = useCallback((input) => {
    userFieldRef.current = input;
  }, []);

  const setPasswordFieldRef = useCallback((input) => {
    passwordFieldRef.current = input;
  }, []);

  const handleEmailChange = useCallback((loginVal) => {
    router.update(routeId, { email: loginVal }, false);
    setState((prev) => {
      const { valid } = validate({ login: loginVal }, loginConstraints);
      return {
        ...prev,
        login: loginVal,
        loginError: !valid ? 'validation.email' : '',
      };
    });
  }, [routeId]);

  const handlePasswordChange = useCallback((passwordVal) => {
    setState((prev) => {
      const { valid } = validate({ password: passwordVal }, passwordConstraints);
      return {
        ...prev,
        password: passwordVal,
        passwordError: !valid ? 'validation.checkField' : '',
      };
    });
  }, []);

  const showLoginError = useCallback(async ({ error }) => {
    const { code, context, meta } = error;
    const { message, translated } = getDisplayErrorMessage(error, 'modal.body_error');

    if (code === EINVALIDCREDENTIALS) {
      failedLoginsRef.current += 1;
    }

    const offerForgotPassword = code === EINVALIDCREDENTIALS && failedLoginsRef.current > 1;

    const confirmed = await dispatch(showModal({
      type: MODAL_PIPELINE_ERROR,
      title: null,
      message,
      confirm: offerForgotPassword ? 'login.forgot_password' : 'modal.ok',
      dismiss: offerForgotPassword ? 'modal.ok' : null,
      params: {
        pipeline: context,
        request: meta.input,
        message: meta.message,
        code,
        translated,
        messageParams: meta.additionalParams,
      },
    }));

    if (offerForgotPassword && confirmed) {
      dispatch(openForgotPassword(state.login));
    }
  }, [dispatch, state.login]);

  const handleSubmitForm = useCallback((event) => {
    event.preventDefault();
    userFieldRef.current?.blur();
    passwordFieldRef.current?.blur();

    if (validateProp && (state.loginError || state.passwordError)) {
      setState(prev => ({
        ...prev,
        showErrors: true,
      }));
      return;
    }

    loginAction(state, redirect || {}, showLoginError);
  }, [validateProp, state, loginAction, redirect, showLoginError]);

  const togglePasswordVisibility = useCallback(() => {
    setState(prev => ({
      ...prev,
      isPasswordVisible: !prev.isPasswordVisible,
    }));
  }, []);

  const handlePasswordToggleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      togglePasswordVisibility();
    }
  }, [togglePasswordVisibility]);

  const {
    login, showErrors, loginError, password, passwordError, isPasswordVisible,
  } = state;

  const hasLoginError = showErrors && loginError.length > 0;
  const hasPasswordError = showErrors && passwordError.length > 0;
  const VisibilityToggleIcon = isPasswordVisible ? VisibilityOffIcon : VisibilityIcon;
  const isCheckout = redirect?.location === CHECKOUT_PATH;

  return (
    <View>
      <CloseBar shadow={false} />
      <section className={classes.container} data-test-id="LoginPage">
        <Portal name={PAGE_LOGIN_BEFORE} />
        <Portal name={PAGE_LOGIN}>
          <Typography variant="h1" component="div" className="theme__headline">
            <I18n.Text string="login.headline" />
          </Typography>
          <Typography variant="h4" component="div" color="textSecondary" className={cx(classes.subline, 'theme__sub-headline')}>
            <I18n.Text string="login.subline" />
          </Typography>
          <Portal name={PAGE_LOGIN_FORM_BEFORE} />
          <Portal name={PAGE_LOGIN_FORM}>
            <form onSubmit={handleSubmitForm} noValidate className={classes.form}>
              <TextField
                required
                type="email"
                name="email"
                className={classes.input}
                label="login.email"
                onChange={handleEmailChange}
                value={login}
                setRef={setUserFieldRef}
                errorText={showErrors ? loginError : ''}
                attributes={{
                  'aria-invalid': hasLoginError,
                  'aria-describedby': hasLoginError ? 'ariaError-email' : null,
                }}
                leftElement={<PersonIcon className={cx(classes.icon, classes.iconLeft)} />}
              />
              <TextField
                required
                type={isPasswordVisible ? 'text' : 'password'}
                name="password"
                className={classes.input}
                label="login.password"
                onChange={handlePasswordChange}
                value={password}
                setRef={setPasswordFieldRef}
                errorText={showErrors ? passwordError : ''}
                attributes={{
                  'aria-invalid': hasPasswordError,
                  'aria-describedby': hasPasswordError ? 'ariaError-password' : null,
                }}
                leftElement={<LockIcon className={cx(classes.icon, classes.iconLeft)} />}
                rightElement={(
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={togglePasswordVisibility}
                    onKeyDown={handlePasswordToggleKeyDown}
                    aria-label={isPasswordVisible
                      ? i18n.text('login.hide_password')
                      : i18n.text('login.show_password')}
                    className={classes.toggleButton}
                  >
                    <VisibilityToggleIcon className={cx(classes.icon, classes.iconRight)} />
                  </div>
                )}
              />
              <Typography variant="caption" align="right" component="div" className={classes.forgotWrapper}>
                <ForgotPassword email={login} />
              </Typography>
              <SurroundPortals portalName={PAGE_LOGIN_FORM_SUBMIT}>
                <div className={classes.buttonWrapper} data-test-id="LoginButton">
                  <Button
                    type="submit"
                    color="primary"
                    fullWidth
                    disabled={isLoading || isDisabled}
                  >
                    <I18n.Text string="login.button" />
                  </Button>
                </div>
              </SurroundPortals>
            </form>
          </Portal>
          <Portal name={PAGE_LOGIN_FORM_AFTER} />
          <div>
            <Portal name={PAGE_LOGIN_REGISTER_LINK_BEFORE} />
            <Portal name={PAGE_LOGIN_REGISTER_LINK}>
              <I18n.Text string="login.no_account" className={classes.noAccount} />
              <Link
                href={`${REGISTER_PATH}${isCheckout ? '?checkout=1' : ''}`}
                className={classes.signup}
                disabled={isLoading || isDisabled}
              >
                <I18n.Text string="login.signup" />
              </Link>
            </Portal>
            <Portal name={PAGE_LOGIN_REGISTER_LINK_AFTER} />
          </div>
        </Portal>
        <Portal name={PAGE_LOGIN_AFTER} />
      </section>
    </View>
  );
};

Login.propTypes = {
  login: PropTypes.func.isRequired,
  visible: PropTypes.bool.isRequired,
  isDisabled: PropTypes.bool,
  isLoading: PropTypes.bool,
  redirect: PropTypes.shape(),
  validate: PropTypes.bool,
};

Login.defaultProps = {
  isDisabled: false,
  isLoading: false,
  redirect: {},
  validate: true,
};

export default connect(props => (
  <RouteContext.Consumer>
    {({ state, visible }) => (
      <LoadingContext.Consumer>
        {({ isLoading }) => (
          <Login
            {...props}
            isLoading={isLoading(LOGIN_PATH)}
            redirect={state.redirect}
            visible={visible}
          />
        )}
      </LoadingContext.Consumer>
    )}
  </RouteContext.Consumer>
));
