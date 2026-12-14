/**
 * Checks whether a value is a string with visible text.
 * @param value The value to check.
 * @returns Whether the value is a string that is not empty or whitespace only.
 */
export const hasText = (value: unknown): value is string => (
  typeof value === 'string' && value.trim() !== ''
);
