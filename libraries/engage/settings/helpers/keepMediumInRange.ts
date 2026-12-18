import type { PerScreenSize } from '../types/appSettings';

/**
 * Keeps the medium value between the small and the large value, so the count never drops as the
 * screen gets wider.
 * @param values The values keyed by screen size.
 * @returns The values with the medium value clamped, or the input when there is nothing to clamp.
 */
export const keepMediumInRange = <T extends PerScreenSize>(values: T): T => {
  const { small, medium, large } = values;

  if (typeof medium !== 'number') {
    return values;
  }

  const lower = typeof small === 'number' ? small : -Infinity;
  // A large value below small doesn't pull medium under small: medium follows small then.
  const upper = typeof large === 'number' ? Math.max(large, lower) : Infinity;
  const clamped = Math.min(Math.max(medium, lower), upper);

  return clamped === medium ? values : {
    ...values,
    medium: clamped,
  };
};
