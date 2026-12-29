import React, { forwardRef } from 'react';
import PropTypes from 'prop-types';
import { createPortal } from 'react-dom';
import { hasWebBridge } from '@shopgate/engage/core/helpers/bridge';
import { useKeyboardState } from '@shopgate/engage/core/hooks/events/useKeyboardState';
import { useTrackModalState } from '@shopgate/engage/a11y/hooks';
import { makeStyles } from '@shopgate/engage/styles';

const useStyles = makeStyles()(theme => ({
  container: {
    position: 'fixed',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    zIndex: 2000,
  },
  layout: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    // While iOS rotates the screen, a fixed element keeps its old size until the end. Viewport
    // units have the new size right away, so the content doesn't jump. In the browser they would
    // include the address bar and the scrollbar.
    width: hasWebBridge() ? '100%' : '100vw',
    height: hasWebBridge() ? '100%' : '100vh',
    boxSizing: 'border-box',
  },
  content: {
    position: 'relative',
    maxWidth: '100vw',
    maxHeight: '100vh',
    paddingTop: theme.layout.safeArea.top,
    paddingBottom: theme.layout.safeArea.bottom,
    overflowY: 'auto',
  },
}));

/**
 * The Modal component.
 * @param {Object} props The component props.
 * @param {Object} props.classes The component classes.
 * @returns {JSX.Element}
 */
const Modal = forwardRef(({
  children, classes: customClasses, ...props
}, ref) => {
  const { classes, cx } = useStyles();
  // Track modal visibility for accessibility purposes.
  useTrackModalState();
  // Keeps the content centered in the area above the keyboard, so inputs inside stay visible.
  const keyboard = useKeyboardState();

  return (
    createPortal((
      <div
        className={cx(classes.container, customClasses?.container, 'common__modal')}
        role="alertdialog"
        aria-modal
        {...props}
        ref={ref}
      >
        <div
          className={cx(classes.layout, customClasses?.layout)}
          style={{
            paddingBottom: keyboard.overlap,
            transition: `padding-bottom ${keyboard.duration}s ease-out`,
          }}
        >
          <div className={cx(classes.content, customClasses?.content)}>
            {children}
          </div>
        </div>
      </div>
    ), document.getElementById('portals'))
  );
});

Modal.propTypes = {
  children: PropTypes.node,
  classes: PropTypes.shape({
    container: PropTypes.string,
    layout: PropTypes.string,
    content: PropTypes.string,
  }),
};

Modal.defaultProps = {
  children: null,
  classes: {
    container: '',
    layout: '',
    content: '',
  },
};

export default Modal;
