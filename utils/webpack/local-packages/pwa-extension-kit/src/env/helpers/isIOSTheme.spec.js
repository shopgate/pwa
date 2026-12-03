import isiOSTheme from './isIOSTheme';

describe('isiOSTheme', () => {
  const orgTHEME = process.env.THEME;
  afterAll(() => {
    process.env.THEME = orgTHEME;
  });
  it('should return true for the nova theme', () => {
    process.env.THEME = 'theme-nova';
    expect(isiOSTheme()).toBe(true);
  });
  it('should return true for the deployed theme id', () => {
    process.env.THEME = '@shopgate-theme-ios11';
    expect(isiOSTheme()).toBe(true);
  });
});
