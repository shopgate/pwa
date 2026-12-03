import { useEffect } from 'react';
import { useIframeMessenger } from '@shopgate/engage/admin-preview/hooks';
import { ALLOWED_ADMIN_PREVIEW_ORIGINS } from '@shopgate/engage/admin-preview/constants';
import {
  applyAppTexts,
  createAppTextsPreviewReadyMessage,
} from '@shopgate/engage/admin-preview/helpers';
import type { AppTextsPreviewMessage } from './types';

/**
 * Bridge that connects the app to the preview of the admin's Texts page and to the CMS page
 * preview. It applies every draft the admin sends.
 */
const AppTextsPreviewBridge = () => {
  const { sendToParent } = useIframeMessenger<AppTextsPreviewMessage>((data) => {
    if (data?.type !== 'receiveAppTexts') {
      return;
    }

    sendToParent(applyAppTexts(data.payload?.texts));
  }, ALLOWED_ADMIN_PREVIEW_ORIGINS);

  useEffect(() => {
    sendToParent(createAppTextsPreviewReadyMessage());
  }, [sendToParent]);

  return null;
};

export default AppTextsPreviewBridge;
