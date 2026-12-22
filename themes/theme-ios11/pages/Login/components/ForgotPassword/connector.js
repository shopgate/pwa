import { connect } from 'react-redux';
import { openForgotPassword } from '../../actions';

/**
 * Connects the dispatch function to a callable function in the props.
 * @param {Function} dispatch The redux dispatch function.
 * @return {Object} The extended component props.
 */
const mapDispatchToProps = dispatch => ({
  showForgotPasswordPopup: () => dispatch(openForgotPassword()),
});

export default connect(null, mapDispatchToProps);
