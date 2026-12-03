import { withScope, captureMessage } from '@sentry/browser';
import {
  applyAppTexts,
  createAppTextsPreviewReadyMessage,
  getReferrerOrigin,
  isAllowedOrigin,
  isAppTextsAdminPreviewActive,
} from '../helpers';
import { ALLOWED_ADMIN_PREVIEW_ORIGINS } from '../constants';
import type { AppTextsPreviewMessage } from '../components/AppTextsPreviewBridge/types';

const REQUEST_TIMEOUT = 3000;

/**
 * Waits for the first draft texts from the admin's Texts page and applies them before the app
 * renders, so the first paint shows the draft. Works like awaitInitialFrontendSettings: the
 * handshake goes to the referrer origin, and the AppTextsPreviewBridge takes over once it mounted.
 *
 * Resolves when the texts arrived or when REQUEST_TIMEOUT elapsed, and never rejects - without an
 * answer the app starts with its default texts.
 * @returns A promise that resolves once the first texts settled.
 */
export const awaitInitialAppTexts = (): Promise<void> =>
  new Promise((resolve) => {
    if (!isAppTextsAdminPreviewActive()) {
      resolve();
      return;
    }

    let settled = false;
    let timeout: ReturnType<typeof setTimeout>;

    /**
     * Resolves the promise once, whichever of texts / timeout comes first, and stops listening.
     */
    const settle = () => {
      if (settled) {
        return;
      }

      settled = true;
      clearTimeout(timeout);
      window.removeEventListener('message', handleMessage);
      resolve();
    };

    /**
     * Handles the first trusted texts message.
     * @param event The message event.
     */
    function handleMessage(event: MessageEvent<AppTextsPreviewMessage>) {
      if (!isAllowedOrigin(event.origin, ALLOWED_ADMIN_PREVIEW_ORIGINS)) return;
      if (event.source !== window.parent) return;

      const { data } = event;

      if (data?.type !== 'receiveAppTexts') return;

      window.parent.postMessage(applyAppTexts(data.payload?.texts), event.origin);

      settle();
    }

    window.addEventListener('message', handleMessage);

    timeout = setTimeout(() => {
      withScope((scope) => {
        scope.setLevel('warning');
        scope.setExtra('timeout', REQUEST_TIMEOUT);
        captureMessage('Waiting for the initial app texts took too long');
      });

      settle();
    }, REQUEST_TIMEOUT);

    const parentOrigin = getReferrerOrigin();

    if (isAllowedOrigin(parentOrigin, ALLOWED_ADMIN_PREVIEW_ORIGINS)) {
      window.parent.postMessage(createAppTextsPreviewReadyMessage(), parentOrigin);
    }
  });
