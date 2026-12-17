import { connect } from 'react-redux';
import { updateStatusColumnBackground } from '@shopgate/engage/core/actions';
import { getHistoryLocation } from '@shopgate/engage/core/selectors';
import { getModalCount } from '@shopgate/engage/a11y/selectors';
import {
  getActiveTab,
  isTabBarVisible,
  isTabBarEnabled,
} from './selectors';

/**
 * Maps the contents of the state to the component props.
 * @param {Object} state The current application state.
 * @return {Object} The extended component props.
 */
const mapStateToProps = state => ({
  activeTab: getActiveTab(state),
  isVisible: isTabBarVisible(state),
  isEnabled: isTabBarEnabled(state),
  path: getHistoryLocation(state),
  modalCount: getModalCount(state),
});

/**
 * Maps the action dispatchers to the component props.
 * @param {Function} dispatch The redux dispatch function.
 * @return {Object} The extended component props.
 */
const mapDispatchToProps = dispatch => ({
  updateStatusColumn: color => dispatch(updateStatusColumnBackground(color)),
});

export default connect(mapStateToProps, mapDispatchToProps);

