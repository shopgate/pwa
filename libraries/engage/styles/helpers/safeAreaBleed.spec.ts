import layout from '../theme/createTheme/layout';
import { getSafeAreaBleed } from './safeAreaBleed';

describe('styles/helpers/getSafeAreaBleed', () => {
  it('pulls the element out by the side safe areas and pads its content back in', () => {
    expect(getSafeAreaBleed(layout)).toEqual({
      marginLeft: 'calc(-1 * var(--safe-area-inset-left))',
      marginRight: 'calc(-1 * var(--safe-area-inset-right))',
      paddingLeft: 'var(--safe-area-inset-left)',
      paddingRight: 'var(--safe-area-inset-right)',
    });
  });
});
