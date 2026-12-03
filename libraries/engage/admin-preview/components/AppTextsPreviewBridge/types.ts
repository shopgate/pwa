import type { Locale, ThemeFile } from '@shopgate/engage/i18n/helpers/locale';

/**
 * Dot path into the merged locales, e.g. `cart.allow_substitution`. Own snippets start with `custom.`.
 */
export type TextKey = string;

/**
 * Overrides of one locale. A key that is not in the map shows the default.
 */
export type TextOverrides = Record<TextKey, string>;

/**
 * Overrides of all locales of a merchant, keyed by normalized locale, e.g. `en-gb`.
 */
export type AppTextsByLocale = Record<Locale, TextOverrides>;

/**
 * Outbound. The overrides the app applied for its build locale, and the ones it rejected.
 */
export type AppTextsAppliedMessage = {
  /**
   * Message type.
   */
  type: 'appTextsApplied';
  /**
   * Result of the last applied draft.
   */
  payload: {
    /**
     * The locale the app applied, its normalized build locale, e.g. `en-gb`.
     */
    locale: Locale;
    /**
     * Overrides the app rejected and replaced by the default.
     */
    invalidKeys: TextKey[];
  };
};

/**
 * Messages between the admin and the app texts preview bridge.
 */
export type AppTextsPreviewMessage =
  | {
    /**
     * Outbound. Announces that the Texts or page preview listens for `receiveAppTexts`.
     */
    type: 'appTextsPreviewReady';
    /**
     * What the app supports and which texts it applies.
     */
    payload: {
      /**
       * Preview features of this app version.
       */
      features: readonly ['appTexts'];
      /**
       * The normalized locale the app was built for, e.g. `en-gb`.
       */
      buildLocale: Locale;
      /**
       * The theme locale file the app runs on, e.g. `en-US`.
       */
      buildFile: ThemeFile;
    };
  }
  | {
    /**
     * Inbound. The full draft of all locales. Replaces the overrides the app applied before.
     */
    type: 'receiveAppTexts';
    /**
     * The draft texts.
     */
    payload?: {
      /**
       * Overrides per locale. The app applies only those of its build locale.
       */
      texts?: AppTextsByLocale;
    };
  }
  | AppTextsAppliedMessage;
