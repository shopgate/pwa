import React, { useContext, useLayoutEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { makeStyles } from '@shopgate/engage/styles';
import { ButtonBase } from '@shopgate/engage/components/v2';
import { I18n } from '@shopgate/engage/components';
import { NO_RELATIVE_COLOR, TAB_BAR_WIDE_MIN_WIDTH } from '../../constants';
import { useTabBarSettings } from '../../hooks';
import { ANDROID } from '../../motion';
import { TabBarHighlightContext } from '../TabBarHighlight/context';
import { createAndroidTabShape } from '../TabBarHighlight/shape';

const useStyles = makeStyles()(theme => ({
  container: {
    display: 'flex',
    position: 'relative',
    // ButtonBase hides overflow to contain its ripple, which would clip the cart badge that sits
    // above the tab. The ripple is disabled here anyway.
    overflow: 'visible',
    flexBasis: 0,
    flexDirection: 'column',
    flexGrow: 1,
    alignItems: 'center',
    fontWeight: 500,
    fontSize: '0.64rem',
    height: '100%',
    '& > svg': {
      flexGrow: 1,
      marginRight: 'auto',
      marginLeft: 'auto',
      minHeight: 32,
    },
  },
  regular: {
    color: theme.components.tabBar.inactive,
  },
  highlighted: {
    color: theme.components.tabBar.active,
  },
  label: {
    '&:not(:empty)': {
      display: 'block',
    },
  },
  system: {
    display: 'grid',
    flexShrink: 1,
    gridTemplateColumns: 'minmax(0, 1fr)',
    alignContent: 'center',
    justifyItems: 'center',
    minWidth: 0,
    '& > .theme__tab-bar__tab-bar-action__label': {
      gridArea: '2 / 1',
      maxWidth: '100%',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    '& .theme__tab-bar__badge': {
      gridArea: '1 / 1 / 2 / 2',
      left: 'calc(50% + 12px)',
    },
  },
  androidPressedShape: createAndroidTabShape(theme),
  systemHighlighted: {
    fontWeight: 600,
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  ios: {
    gridTemplateRows: '25px 13px',
    padding: '0 2px',
    fontSize: 10,
    lineHeight: '13px',
    color: theme.components.tabBar.iosInactive,
    '& > svg, & > .theme__tab-bar__icon': {
      width: 25,
      height: 25,
      minHeight: 0,
      fontSize: 25,
    },
    '& .theme__tab-bar__badge': {
      top: -5,
      background: theme.components.tabBar.iosBadgeBackground,
      color: theme.components.tabBar.iosBadgeColor,
    },
    '[aria-orientation="vertical"] &': {
      flex: '0 0 50px',
      gridTemplateRows: '25px',
      width: '100%',
      height: 50,
      '& > .theme__tab-bar__tab-bar-action__label': {
        position: 'absolute',
        width: 1,
        height: 1,
        clipPath: 'inset(50%)',
      },
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  iosFeedback: {
    '[data-pressing] &:not([data-pressed])': {
      color: theme.components.tabBar.iosInactive,
    },
    '&[data-pressed]': {
      color: theme.components.tabBar.iosActive,
      [NO_RELATIVE_COLOR]: {
        color: theme.palette.text.primary,
      },
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  androidFeedback: {
    '&::before': {
      zIndex: -1,
      background: 'currentColor',
      opacity: 0,
      transition: `opacity ${ANDROID.pressedFadeDuration}`,
    },
    '&:active::before': {
      opacity: ANDROID.pressedOpacity,
      transitionDuration: '0s',
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  iosHighlighted: {
    color: theme.components.tabBar.iosActive,
    [NO_RELATIVE_COLOR]: {
      color: theme.palette.text.primary,
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  android: {
    gridTemplateRows: '32px 16px',
    rowGap: 4,
    padding: '0 2px',
    fontSize: 12,
    lineHeight: '16px',
    color: theme.components.tabBar.androidInactive,
    '& > svg, & > .theme__tab-bar__icon': {
      alignSelf: 'center',
      width: 24,
      height: 24,
      minHeight: 0,
      fontSize: 24,
    },
    '& .theme__tab-bar__badge': {
      top: -2,
      background: theme.components.tabBar.androidBadgeBackground,
      color: theme.components.tabBar.androidBadgeColor,
    },
    [theme.breakpoints.up(TAB_BAR_WIDE_MIN_WIDTH)]: {
      flex: '0 1 auto',
      width: 148,
      gridTemplateRows: '32px',
      gridTemplateColumns: 'auto minmax(0, auto)',
      columnGap: 4,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0 16px',
      fontSize: 14,
      lineHeight: '20px',
      '& > .theme__tab-bar__tab-bar-action__label': {
        gridArea: '1 / 2',
      },
      '& .theme__tab-bar__badge': {
        top: -4,
      },
    },
    [NO_RELATIVE_COLOR]: {
      color: theme.palette.text.primary,
    },
  },
  // eslint-disable-next-line tss-unused-classes/unused-classes
  androidHighlighted: {
    color: theme.components.tabBar.androidActive,
    [NO_RELATIVE_COLOR]: {
      color: theme.palette.text.primary,
    },
  },
}));

/**
 * Renders the tab bar action component.
 * @param {Object} props The component properties.
 * @param {React.ReactElement} props.icon The icon of the action.
 * @param {string} props.label The label of the action.
 * @param {boolean} props.isHighlighted Whether the action is highlighted (selected).
 * @param {Function} props.onClick The click handler for the action.
 * @param {number} props.tabIndex The tab index for the action.
 * @param {boolean} props.['aria-hidden'] The aria-hidden attribute for accessibility.
 * @param {string} props.['aria-label'] The aria-label attribute for accessibility.
 * @param {React.ReactNode} props.children The children of the action.
 * @returns {JSX}
 */
const TabBarAction = ({
  icon: Icon,
  label,
  isHighlighted,
  onClick,
  tabIndex,
  'aria-hidden': ariaHidden,
  'aria-label': ariaLabel,
  children,
  ...props
}) => {
  const { classes, cx } = useStyles();
  const { showLabels = true, style = 'individual' } = useTabBarSettings();
  const reportActiveTab = useContext(TabBarHighlightContext);
  const ref = useRef(null);

  useLayoutEffect(() => (
    isHighlighted && reportActiveTab ? reportActiveTab(ref.current) : undefined
  ), [isHighlighted, reportActiveTab]);

  // Remove some props that are not meant for the Button component.
  const {
    // eslint-disable-next-line react/prop-types
    dispatch, historyPush, path, type, ...buttonProps
  } = props;

  const className = cx(
    'theme__tab-bar__tab-bar-action',
    classes.container,
    { [classes.highlighted]: isHighlighted },
    { 'tab-active': isHighlighted },
    { [classes.regular]: !isHighlighted },
    style !== 'individual' && [
      classes.system,
      classes[style],
      style === 'android' && classes.androidPressedShape,
      classes[`${style}Feedback`],
      isHighlighted && classes.systemHighlighted,
      isHighlighted && classes[`${style}Highlighted`],
    ]
  );

  return (
    <ButtonBase
      ref={ref}
      disableRipple
      className={className}
      onClick={onClick}
      aria-selected={!ariaHidden && isHighlighted}
      aria-hidden={ariaHidden}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      data-type={type}
      role="tab"
      {...buttonProps}
    >
      {Icon}
      <div className={cx(classes.label, 'theme__tab-bar__tab-bar-action__label')} data-test-id={label}>
        {showLabels && <I18n.Text string={label} />}
      </div>
      {children}
    </ButtonBase>
  );
};

TabBarAction.propTypes = {
  label: PropTypes.node.isRequired,
  'aria-hidden': PropTypes.bool,
  'aria-label': PropTypes.string,
  children: PropTypes.node,
  icon: PropTypes.element,
  isHighlighted: PropTypes.bool,
  onClick: PropTypes.func,
  tabIndex: PropTypes.number,
};

TabBarAction.defaultProps = {
  'aria-hidden': null,
  'aria-label': null,
  children: null,
  icon: null,
  isHighlighted: false,
  onClick: null,
  tabIndex: null,
};

export default TabBarAction;
