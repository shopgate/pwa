import layout from '../theme/createTheme/layout';
import { getBarClearance, getBarClearanceBeyondSafeArea } from './barClearance';

describe('styles/helpers/getBarClearance', () => {
  it('builds the clearance of the left edge from both region insets', () => {
    expect(getBarClearance(layout, 'topBar', 'left')).toBe(
      'max(var(--safe-area-inset-left), calc(var(--top-bar-inset-left, 0px) - var(--top-bar-inset-right, 0px)))'
    );
  });

  it('builds the clearance of the right edge from both region insets', () => {
    expect(getBarClearance(layout, 'bottomBar', 'right')).toBe(
      'max(var(--safe-area-inset-right), calc(var(--bottom-bar-inset-right, 0px) - var(--bottom-bar-inset-left, 0px)))'
    );
  });

  it('builds the clearance beyond the safe area', () => {
    expect(getBarClearanceBeyondSafeArea(layout, 'topBar', 'right')).toBe(
      'calc(max(var(--safe-area-inset-right), calc(var(--top-bar-inset-right, 0px) - var(--top-bar-inset-left, 0px))) - var(--safe-area-inset-right))'
    );
  });
});
