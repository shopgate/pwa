import type { Theme } from '@shopgate/engage/styles';
import { TAB_BAR_WIDE_MIN_WIDTH } from '../../constants';

/**
 * Creates the box of the Android shape behind a tab, for the highlight and the pressed state.
 * @param theme The current theme.
 * @returns The styles.
 */
export const createAndroidTabShape = (theme: Theme) => ({
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 6,
    left: 'calc(50% - 28px)',
    width: 56,
    height: 32,
    borderRadius: 16,
  },
  [theme.breakpoints.up(TAB_BAR_WIDE_MIN_WIDTH)]: {
    '&::before': {
      top: 12,
      left: 4,
      width: 'calc(100% - 8px)',
      height: 40,
      borderRadius: 20,
    },
  },
} as const);
