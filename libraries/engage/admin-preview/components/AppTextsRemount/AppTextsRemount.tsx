import {
  Fragment, useEffect, useState, type ReactNode,
} from 'react';
import { i18n } from '@shopgate/engage/core/helpers/i18n';
import { isAdminPreviewActive } from '../../helpers';

/**
 * Props of AppTextsRemount.
 */
type AppTextsRemountProps = {
  /**
   * Whether new texts remount the children. Defaults to the Texts, Theme Config and page previews.
   */
  enabled?: boolean;
  /**
   * The content that shows texts.
   */
  children?: ReactNode;
};

/**
 * Remounts its children whenever the admin preview applied new texts, so components show them
 * without a reload, including those that translated a text once on mount.
 */
const AppTextsRemount = ({
  enabled = isAdminPreviewActive(),
  children = null,
}: AppTextsRemountProps) => {
  const [revision, setRevision] = useState<number>(i18n.revision);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    setRevision(i18n.revision);

    return i18n.subscribe(() => setRevision(i18n.revision));
  }, [enabled]);

  return <Fragment key={revision}>{children}</Fragment>;
};

export default AppTextsRemount;
