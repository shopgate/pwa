import React, { useMemo, useRef } from 'react';
import PropTypes from 'prop-types';
import Portal from '@shopgate/pwa-common/components/Portal';
import {
  NAV_MENU_APP_SETTINGS,
  NAV_MENU_CONTENT_BEFORE,
  NAV_MENU_CONTENT_AFTER,
} from '@shopgate/pwa-common/constants/Portals';
import { ClientInformation } from '@shopgate/engage/development/components';
import { SurroundPortals, View } from '@shopgate/engage/components';
import { IconButton } from '@shopgate/engage/components/v2';
import ThemeIcon from '@shopgate/engage/icons/components/ThemeIcon';
import { i18n } from '@shopgate/engage/core';
import { makeStyles, keyframes } from '@shopgate/engage/styles';
import { BackBar } from 'Components/AppBar/presets';
import Headline from 'Components/Headline';
import { APP_SETTINGS_PATH } from 'Pages/AppSettings/constants';
import { useIsAppSettingsVisible } from 'Pages/AppSettings/useIsAppSettingsVisible';
import Quicklinks from './components/Quicklinks';
import StoreInfo from './components/StoreInfo';
import UserMenu from './components/UserMenu';
import portalProps from './portalProps';
import connect from './connector';

const headline = {
  flexGrow: 1,
  margin: 0,
};

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const useStyles = makeStyles()({
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '24px 20px 16px',
  },
  appSettings: {
    flexShrink: 0,
    margin: '-4px -10px -4px 0',
  },
  headlineChanged: {
    animation: `${fadeIn} 0.3s ease-out`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
});

/**
 * @param {Object} props Props.
 * @returns {JSX.Element}
 */
const More = (props) => {
  const { isLoggedIn, user } = props;
  const { classes, cx } = useStyles();
  const isAppSettingsVisible = useIsAppSettingsVisible();
  const firstName = isLoggedIn ? user?.firstName : null;

  const welcomeMessage = useMemo(() => {
    if (firstName) {
      return i18n.text('navigation.welcome_message', { name: firstName });
    }
    return i18n.text('login.headline');
  }, [firstName]);

  const initialWelcomeMessage = useRef(welcomeMessage);
  const isWelcomeMessageChanged = welcomeMessage !== initialWelcomeMessage.current;

  return (
    <View aria-hidden={false}>
      <BackBar right={null} />
      <div className={cx(classes.header, 'theme__more__header')}>
        <Headline
          key={welcomeMessage}
          style={headline}
          tag="h1"
          text={welcomeMessage}
          className={isWelcomeMessageChanged ? classes.headlineChanged : undefined}
        />
        <SurroundPortals portalName={NAV_MENU_APP_SETTINGS} portalProps={portalProps}>
          {isAppSettingsVisible && (
            <IconButton
              href={APP_SETTINGS_PATH}
              size="large"
              aria-label={i18n.text('appSettings.title')}
              className={cx(classes.appSettings, 'theme__more__app-settings')}
            >
              <ThemeIcon name="settings" />
            </IconButton>
          )}
        </SurroundPortals>
      </div>
      {!isLoggedIn && <UserMenu {...props} />}
      <Portal name={NAV_MENU_CONTENT_BEFORE} props={portalProps} />
      {isLoggedIn && <UserMenu {...props} />}
      <Quicklinks />
      <StoreInfo />
      <Portal name={NAV_MENU_CONTENT_AFTER} props={portalProps} />
      <ClientInformation />
    </View>
  );
};

More.propTypes = {
  isLoggedIn: PropTypes.bool,
  logout: PropTypes.func,
  user: PropTypes.shape(),
};

More.defaultProps = {
  isLoggedIn: false,
  logout: () => { },
  user: null,
};

export default connect(More);
