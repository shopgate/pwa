import { i18n } from '@shopgate/engage/core/helpers/i18n';
import { getBuildFile, getBuildLocale } from '@shopgate/engage/i18n/helpers/locale';
import type {
  AppTextsAppliedMessage,
  AppTextsByLocale,
  AppTextsPreviewMessage,
  TextOverrides,
} from '../components/AppTextsPreviewBridge/types';

let lastOverrides: TextOverrides | null = null;
let lastAnswer: AppTextsAppliedMessage | null = null;

/**
 * Checks whether two override maps hold the same texts.
 * @param a The first overrides.
 * @param b The second overrides.
 * @returns Whether both have the same keys and texts.
 */
const isSameOverrides = (a: TextOverrides, b: TextOverrides): boolean => {
  const keys = Object.keys(a);

  return keys.length === Object.keys(b).length && keys.every(key => (
    Object.prototype.hasOwnProperty.call(b, key) && a[key] === b[key]
  ));
};

/**
 * Creates the handshake of the Texts preview.
 * @returns The ready message with the locale and theme file the app was built for.
 */
export const createAppTextsPreviewReadyMessage = (): AppTextsPreviewMessage => ({
  type: 'appTextsPreviewReady',
  payload: {
    features: ['appTexts'],
    buildLocale: getBuildLocale(),
    buildFile: getBuildFile(),
  },
});

/**
 * Applies the draft texts of the build locale. Other locales are ignored. Texts that equal the last
 * applied ones are not applied again, so the app does not remount, and get the last answer.
 * @param texts The draft texts of all locales.
 * @returns The answer for the admin.
 */
export const applyAppTexts = (texts?: AppTextsByLocale): AppTextsAppliedMessage => {
  const locale = getBuildLocale();
  const overrides = texts?.[locale] ?? {};

  if (lastOverrides && lastAnswer && isSameOverrides(lastOverrides, overrides)) {
    return lastAnswer;
  }

  lastOverrides = overrides;
  lastAnswer = {
    type: 'appTextsApplied',
    payload: {
      locale,
      invalidKeys: i18n.setOverrides(overrides),
    },
  };

  return lastAnswer;
};
