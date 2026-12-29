import type { ComponentType, ReactNode } from 'react';
import { SurroundPortals, View } from '@shopgate/engage/components';
import {
  PERMISSION_ID_APP_TRACKING_TRANSPARENCY,
  PERMISSION_ID_CAMERA,
  PERMISSION_ID_LOCATION,
  PERMISSION_ID_PUSH,
} from '@shopgate/engage/core/constants';
import { useAppSelector } from '@shopgate/engage/core/hooks';
import { getIsIosApp } from '@shopgate/engage/core/selectors';
import { makeStyles } from '@shopgate/engage/styles';
import {
  APP_SETTINGS_CAMERA,
  APP_SETTINGS_CONTENT,
  APP_SETTINGS_LOCATION,
  APP_SETTINGS_PUSH,
  APP_SETTINGS_TRACKING,
} from '@shopgate/pwa-common/constants/Portals';
import { BackBar } from 'Components/AppBar/presets';
import PageNotFound from '../404';
import PermissionEntry from './components/PermissionEntry';
import { useIsAppSettingsVisible } from './useIsAppSettingsVisible';

const ViewComponent = View as ComponentType<{
  'aria-hidden'?: boolean;
  children?: ReactNode;
}>;

const useStyles = makeStyles({ name: 'AppSettings' })(theme => ({
  root: {
    width: '100%',
    maxWidth: 720,
    margin: '0 auto',
    padding: theme.spacing(1, 2.5, 4),
  },
}));

/**
 * The page on which users see and change what the app may access.
 * @returns The page, or the not found page while the app settings are not available.
 */
const AppSettings = () => {
  const { classes, cx } = useStyles();
  const isVisible = useIsAppSettingsVisible();
  const isIosApp = useAppSelector(getIsIosApp);

  if (!isVisible) {
    return <PageNotFound />;
  }

  return (
    <ViewComponent aria-hidden={false}>
      <BackBar title="appSettings.title" right={null} />
      <SurroundPortals portalName={APP_SETTINGS_CONTENT}>
        <div className={cx(classes.root, 'theme__app-settings')}>
          <PermissionEntry
            name="push"
            permissionId={PERMISSION_ID_PUSH}
            icon="notification"
            portalName={APP_SETTINGS_PUSH}
          />
          <PermissionEntry
            name="location"
            permissionId={PERMISSION_ID_LOCATION}
            icon="location"
            portalName={APP_SETTINGS_LOCATION}
          />
          <PermissionEntry
            name="camera"
            permissionId={PERMISSION_ID_CAMERA}
            icon="camera"
            portalName={APP_SETTINGS_CAMERA}
          />
          {isIosApp && (
            <PermissionEntry
              name="tracking"
              permissionId={PERMISSION_ID_APP_TRACKING_TRANSPARENCY}
              icon="visibility"
              portalName={APP_SETTINGS_TRACKING}
            />
          )}
        </div>
      </SurroundPortals>
    </ViewComponent>
  );
};

export default AppSettings;
