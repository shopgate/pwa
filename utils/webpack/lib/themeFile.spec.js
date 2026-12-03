const { findThemeFile } = require('./themeFile.cjs');

const files = ['de-DE', 'en-US', 'fr-FR'];

describe('findThemeFile', () => {
  it('picks the file of the locale', () => {
    expect(findThemeFile('de-DE', files)).toEqual({
      file: 'de-DE',
      match: 'exact',
    });
  });

  it('picks a file of the same language', () => {
    expect(findThemeFile('en-GB', files)).toEqual({
      file: 'en-US',
      match: 'language',
    });
    expect(findThemeFile('fr-CA', files)).toEqual({
      file: 'fr-FR',
      match: 'language',
    });
  });

  it('falls back to en-US', () => {
    expect(findThemeFile('ja-JP', files)).toEqual({
      file: 'en-US',
      match: 'default',
    });
  });

  it('falls back to the first file without en-US', () => {
    expect(findThemeFile('ja-JP', ['fr-FR', 'de-DE'])).toEqual({
      file: 'fr-FR',
      match: 'default',
    });
  });
});
