import React from 'react';
import PropTypes from 'prop-types';
import { I18n } from '@shopgate/engage/components';
import Link from '@shopgate/pwa-common/components/Link';
import appConfig from '@shopgate/pwa-common/helpers/config';
import { makeStyles } from '@shopgate/engage/styles';
import connect from './connector';

const { forgotPasswordUrl } = appConfig;

const useStyles = makeStyles()(theme => ({
  root: {
    color: theme.palette.text.secondary,
    position: 'relative',
    display: 'inline-block',
    width: 'auto',
    zIndex: '1',
  },
}));

/**
 * The ForgotPassword component.
 * @param {Object} props The component properties.
 * @returns {JSX}
 */
const ForgotPassword = ({ email, showForgotPasswordPopup }) => {
  const { classes } = useStyles();
  const forgotPasswordString = 'login.forgot_password';

  if (forgotPasswordUrl) {
    return (
      <Link href={forgotPasswordUrl} state={{ email }} className={classes.root}>
        <I18n.Text string={forgotPasswordString} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={classes.root}
      onClick={showForgotPasswordPopup}
      data-test-id="forgotPasswordButton"
    >
      <I18n.Text string={forgotPasswordString} />
    </button>
  );
};

ForgotPassword.propTypes = {
  showForgotPasswordPopup: PropTypes.func.isRequired,
  email: PropTypes.string,
};

ForgotPassword.defaultProps = {
  email: '',
};

export default connect(ForgotPassword);
