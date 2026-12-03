import {
  parse,
  isArgumentElement,
  isDateElement,
  isNumberElement,
  isPluralElement,
  isSelectElement,
  isTagElement,
  isTimeElement,
  type MessageFormatElement,
} from '@formatjs/icu-messageformat-parser';

/**
 * Roots of the locales that hold locale data instead of texts. Merchants can't override them.
 */
export const PROTECTED_TEXT_ROOTS = ['formats', 'supplementalData', 'countries'];

/**
 * Prefix of the merchant's own snippets. They don't exist in the theme locales.
 */
export const CUSTOM_TEXT_PREFIX = 'custom.';

/**
 * What the validation needs to know about a parsed message.
 */
type MessageInfo = {
  /**
   * Names of all variables, including those inside plural and select options.
   */
  variables: Set<string>;
  /**
   * Whether the message contains a tag like `<b>`.
   */
  hasTag: boolean;
};

/**
 * Parses an ICU message the way intl-messageformat does.
 * @param message The message.
 * @returns The variables and tags of the message, or null when it doesn't parse.
 */
const readMessage = (message: string): MessageInfo | null => {
  let elements: MessageFormatElement[];

  try {
    elements = parse(message);
  } catch (e) {
    return null;
  }

  const variables = new Set<string>();
  let hasTag = false;

  /**
   * Collects the variables and tags of parsed message elements.
   * @param list The parsed elements.
   */
  const collect = (list: MessageFormatElement[]) => {
    list.forEach((element) => {
      if (isTagElement(element)) {
        hasTag = true;
        collect(element.children);
        return;
      }

      if (isPluralElement(element) || isSelectElement(element)) {
        variables.add(element.value);
        Object.values(element.options).forEach(option => collect(option.value));
        return;
      }

      if (
        isArgumentElement(element)
        || isNumberElement(element)
        || isDateElement(element)
        || isTimeElement(element)
      ) {
        variables.add(element.value);
      }
    });
  };

  collect(elements);

  return {
    variables,
    hasTag,
  };
};

/**
 * Checks whether a text key belongs to locale data that can't be overridden.
 * @param key The text key, e.g. `formats.distance.units.km`.
 * @returns True for keys under one of the protected roots.
 */
export const isProtectedTextKey = (key: string): boolean =>
  PROTECTED_TEXT_ROOTS.some(root => key === root || key.startsWith(`${root}.`));

/**
 * Checks an override: it has to parse, must not contain tags and may only use variables of the
 * default text. Own snippets (`custom.*`) can't use variables at all, since the app passes none.
 * @param key The text key.
 * @param text The override.
 * @param defaultText The built-in text of the key. Anything but a string counts as no variables.
 * @returns Whether the app can show the override.
 */
export const isValidTextOverride = (key: string, text: unknown, defaultText: unknown): boolean => {
  if (typeof text !== 'string') {
    return false;
  }

  const override = readMessage(text);

  if (!override || override.hasTag) {
    return false;
  }

  const allowedVariables = !key.startsWith(CUSTOM_TEXT_PREFIX) && typeof defaultText === 'string'
    ? readMessage(defaultText)?.variables
    : null;

  return Array.from(override.variables).every(variable => !!allowedVariables?.has(variable));
};
