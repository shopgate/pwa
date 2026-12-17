import { keyframes } from '@shopgate/engage/styles';

const slideInDropdown = keyframes({
  '0%': {
    transform: 'translateY(-100%)',
    clipPath: 'inset(100% -16px -16px)',
  },
  '100%': {
    transform: 'translateY(0)',
    clipPath: 'inset(0 -16px -16px)',
  },
});

/**
 * Styles that slide an opening dropdown out of its top edge, with the timing of the sheets.
 */
export const slideIn = {
  animation: `${slideInDropdown} 300ms cubic-bezier(0.25, 0.1, 0.25, 1)`,
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
};
