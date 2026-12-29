import React, { useMemo, useRef, useLayoutEffect } from 'react';
import PropTypes from 'prop-types';
import { getAbsoluteHeight } from '@shopgate/pwa-common/helpers/dom';
import { makeStyles, setCSSCustomProp, getBarClearanceBeyondSafeArea } from '@shopgate/engage/styles';
import { SurroundPortals } from '@shopgate/engage/components';
import { APP_BAR_CONTENT } from '@shopgate/engage/core/constants';
import Field from './components/Field';
import Icon from './components/Icon';
import Title from './components/Title';
import Right from './components/Right';
import Center from './components/Center';
import Left from './components/Left';
import Below from './components/Below';

/**
 * Builds the height of the status area below the bar region, which the row keeps covering.
 * @param {Object} theme The theme.
 * @param {Object} theme.layout The theme layout.
 * @returns {string} A CSS max() expression.
 */
const getStatusAreaBelowBar = ({ layout }) => (
  `max(0px, calc(${layout.safeArea.top} - ${layout.topBar.insetTop} - ${layout.topBar.height}))`
);

const useStyles = makeStyles()(theme => ({
  outer: {
    boxSizing: 'content-box',
    minHeight: 44,
    paddingTop: theme.layout.topBar.insetTop,
    paddingLeft: theme.layout.safeArea.left,
    paddingRight: theme.layout.safeArea.right,
    background: theme.components.appBar.background,
    color: theme.components.appBar.color,
  },
  inner: {
    display: 'grid',
    gridTemplateColumns: 'minmax(max-content, 1fr) minmax(0, auto) minmax(max-content, 1fr)',
    alignItems: 'center',
    position: 'relative',
    zIndex: 1,
    // The row keeps covering the status area below the bar region (inner Duo display), so iOS
    // doesn't draw its status platter over content scrolled beneath the bar.
    paddingBottom: getStatusAreaBelowBar(theme),
    minHeight: `calc(${theme.layout.topBar.height} + ${getStatusAreaBelowBar(theme)})`,
    // The section already keeps clear of the safe area, so the row only adds what's beyond it.
    paddingLeft: getBarClearanceBeyondSafeArea(theme.layout, 'topBar', 'left'),
    paddingRight: getBarClearanceBeyondSafeArea(theme.layout, 'topBar', 'right'),
  },
  side: {
    display: 'flex',
    alignItems: 'center',
  },
  left: {
    justifyContent: 'flex-start',
  },
  center: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 0,
  },
  right: {
    justifyContent: 'flex-end',
  },
}));

/**
 * Updates the --app-bar-height custom property
 * @param {Object} ref The app bar ref.
 */
const updateAppBarHeight = (ref) => {
  if (!ref.current) {
    return;
  }

  setCSSCustomProp('--app-bar-height', `${getAbsoluteHeight(ref.current)}px`);
};

/**
 * The AppBar component.
 * @param {Object} props The component props.
 * @returns {JSX}
 */
const AppBar = ({
  below,
  center,
  left,
  leftEnd,
  right,
  rightStart,
  classes: parentClasses,
  'aria-hidden': ariaHidden,
  backgroundColor,
  textColor,
  inert,
  ...props
}) => {
  const { classes, cx } = useStyles();
  const contentRef = useRef(null);
  const style = useMemo(() => ({
    ...(backgroundColor ? { '--sg-components-appBar-background': backgroundColor } : {}),
    ...(textColor ? { '--sg-components-appBar-color': textColor } : {}),
  }), [backgroundColor, textColor]);

  const observer = useMemo(() => {
    const Observer = typeof ResizeObserver === 'function' ? ResizeObserver : MutationObserver;
    return new Observer(() => {
      updateAppBarHeight(contentRef);
    });
  }, [contentRef]);

  useLayoutEffect(() => {
    updateAppBarHeight(contentRef);
    observer.observe(contentRef.current, {
      childList: true,
      box: 'border-box',
    });

    return () => {
      observer.disconnect();
    };
  }, [contentRef, observer]);

  useLayoutEffect(() => {
    updateAppBarHeight(contentRef);
  });

  const sectionClasses = cx(classes.outer, parentClasses.outer, 'ui-ios__app-bar');
  const dataAttributes = Object.fromEntries(
    Object.entries(props).filter(([name]) => name.startsWith('data-'))
  );

  return (
    <section
      className={sectionClasses}
      data-test-id="Navigator"
      style={style}
      aria-hidden={ariaHidden}
      inert={inert ? '' : undefined}
      ref={contentRef}
      {...dataAttributes}
    >
      <SurroundPortals portalName={APP_BAR_CONTENT}>
        <div className={cx(classes.inner, 'ui-ios__app-bar__inner', parentClasses.inner)}>
          <div className={cx(classes.side, classes.left, 'ui-ios__app-bar__left')}>
            <Left elements={left} />
            {leftEnd}
          </div>
          <div className={cx(classes.center, 'ui-ios__app-bar__center')}>
            <Center elements={center} />
          </div>
          <div className={cx(classes.side, classes.right, 'ui-ios__app-bar__right')}>
            {rightStart}
            <Right elements={right} />
          </div>
        </div>
      </SurroundPortals>
      <Below elements={below} />
    </section>
  );
};

AppBar.propTypes = {
  'aria-hidden': PropTypes.bool,
  backgroundColor: PropTypes.string,
  below: PropTypes.node,
  center: PropTypes.node,
  classes: PropTypes.shape({
    inner: PropTypes.string,
    outer: PropTypes.string,
  }),
  inert: PropTypes.bool,
  left: PropTypes.node,
  leftEnd: PropTypes.node,
  right: PropTypes.node,
  rightStart: PropTypes.node,
  textColor: PropTypes.string,
};

AppBar.defaultProps = {
  'aria-hidden': null,
  backgroundColor: undefined,
  below: null,
  center: null,
  classes: {
    inner: '',
    outer: '',
  },
  inert: false,
  left: null,
  leftEnd: null,
  right: null,
  rightStart: null,
  textColor: undefined,
};

AppBar.Field = Field;
AppBar.Icon = Icon;
AppBar.Title = Title;

export default AppBar;
