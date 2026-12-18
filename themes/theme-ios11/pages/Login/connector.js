import { connect } from 'react-redux';
import { EINVALIDCREDENTIALS } from '@shopgate/engage/core/constants';
import login from '@shopgate/pwa-common/actions/user/login';
import { DEFAULT_LOGIN_STRATEGY } from '@shopgate/pwa-common/constants/user';

/**
 * Connects the dispatch function to a callable function in the props.
 * @param {Function} dispatch The redux dispatch function.
 * @return {Object} The extended component props.
 */
const mapDispatchToProps = dispatch => ({
  login: (credentials, redirect) => dispatch(
    login(credentials, redirect, DEFAULT_LOGIN_STRATEGY, [EINVALIDCREDENTIALS])
  ),
});

export default connect(null, mapDispatchToProps);
