import { useCallback, useEffect, useState } from 'react';
import {
  SurroundPortals, Switch, ThemeIcon, Typography,
} from '@shopgate/engage/components';
import {
  grantPermissions, requestAppPermissionStatus, showModal,
} from '@shopgate/engage/core/actions';
import type {
  PermissionId, PermissionMeta, PermissionStatus,
} from '@shopgate/engage/core/actions/grantPermissions';
import { openAppSettings } from '@shopgate/engage/core/commands';
import {
  PERMISSION_ID_LOCATION,
  PERMISSION_ID_PUSH,
  PERMISSION_STATUS_GRANTED,
  PERMISSION_STATUS_NOT_SUPPORTED,
} from '@shopgate/engage/core/constants';
import { i18n } from '@shopgate/engage/core/helpers';
import {
  useAppDispatch, useAppEventOnEnterForeground, useAppSelector,
} from '@shopgate/engage/core/hooks';
import { getIsIosApp } from '@shopgate/engage/core/selectors';
import type { IconName } from '@shopgate/engage/icons/types';
import { makeStyles } from '@shopgate/engage/styles';

const USER_INTERACTION_THRESHOLD_MS = 1000;

export interface PermissionEntryProps {
  /** Selects the texts of the entry. */
  name: PermissionMeta['permission'];
  permissionId: PermissionId;
  icon: IconName;
  portalName: string;
}

const useStyles = makeStyles({ name: 'PermissionEntry' })(theme => ({
  root: {
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1.5),
    padding: theme.spacing(1.25, 0),
    '&:not(:last-child)': {
      borderBottom: `1px solid ${theme.components.separatorLine.borderColor}`,
    },
  },
  icon: {
    flexShrink: 0,
    color: theme.palette.text.secondary,
  },
  switch: {
    alignItems: 'center',
    gap: theme.spacing(1.5),
  },
  text: {
    display: 'block',
  },
}));

/**
 * Shows the state of an app permission and lets the user change it: with the question of the
 * system when it was not asked yet, otherwise in the device settings.
 * @returns The entry inside its portals, which also render while there is no entry.
 */
const PermissionEntry = ({
  name, permissionId, icon, portalName,
}: PermissionEntryProps) => {
  const { classes, cx } = useStyles();
  const dispatch = useAppDispatch();
  const isIosApp = useAppSelector(getIsIosApp);
  const [status, setStatus] = useState<PermissionStatus | undefined>();

  const updateStatus = useCallback(async () => {
    const result = await dispatch(requestAppPermissionStatus({ permissionId }));
    setStatus(result.status);
  }, [dispatch, permissionId]);

  useEffect(() => {
    updateStatus();
  }, [updateStatus]);

  useAppEventOnEnterForeground(updateStatus);

  const title = `appSettings.${name}.title`;
  const isGranted = status === PERMISSION_STATUS_GRANTED;
  const canMissInDeviceSettings = isIosApp && permissionId === PERMISSION_ID_LOCATION && !isGranted;

  const offerDeviceSettings = async () => {
    const openSettings = await dispatch(showModal({
      title,
      message: canMissInDeviceSettings
        ? 'appSettings.changeLocationInDeviceSettings'
        : 'appSettings.changeInDeviceSettings',
      confirm: 'permissions.access_denied.settings_button',
      confirmFirst: true,
    }));

    if (openSettings) {
      setTimeout(openAppSettings, 0);
    }
  };

  const changePermission = async () => {
    if (isGranted) {
      await offerDeviceSettings();
      return;
    }

    const requestedAt = Date.now();
    const result = await dispatch(grantPermissions({
      permissionId,
      resolveWithData: true,
      meta: {
        permission: name,
        context: 'appSettings',
      },
    }));
    const wasPushSkipped = permissionId === PERMISSION_ID_PUSH
      && Date.now() - requestedAt <= USER_INTERACTION_THRESHOLD_MS;
    const wasUserInteraction = result.optInRequested && !wasPushSkipped;

    setStatus(result.status);

    if (result.status !== PERMISSION_STATUS_GRANTED && !wasUserInteraction) {
      await offerDeviceSettings();
    }
  };

  return (
    <SurroundPortals
      portalName={portalName}
      portalProps={{
        permissionId,
        status,
        changePermission,
      }}
    >
      {status && status !== PERMISSION_STATUS_NOT_SUPPORTED && (
        <div
          className={cx(classes.root, 'theme__app-settings__entry')}
          data-permission={name}
          data-status={status}
        >
          <ThemeIcon name={icon} size={26} className={classes.icon} />
          <Switch
            checked={isGranted}
            onChange={changePermission}
            color="primary"
            size="large"
            className={classes.switch}
            inputProps={{ role: 'switch' }}
          >
            <Typography component="span" className={classes.text}>
              {i18n.text(title)}
            </Typography>
            <Typography
              component="span"
              variant="body2"
              color="textSecondary"
              className={classes.text}
            >
              {i18n.text(`appSettings.${name}.description`)}
            </Typography>
          </Switch>
        </div>
      )}
    </SurroundPortals>
  );
};

export default PermissionEntry;
