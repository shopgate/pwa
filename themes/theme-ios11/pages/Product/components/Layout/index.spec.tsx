import { getMediaColumnHeight } from './index';

describe('Product / Layout / getMediaColumnHeight', () => {
  it('leaves room for a fixed header', () => {
    expect(getMediaColumnHeight(false)).toContain('var(--app-bar-height');
  });

  it('uses the full height beneath a floating header', () => {
    expect(getMediaColumnHeight(true)).not.toContain('var(--app-bar-height');
  });

  it('always leaves room for the tab bar', () => {
    expect(getMediaColumnHeight(false)).toContain('var(--tabbar-height');
    expect(getMediaColumnHeight(true)).toContain('var(--tabbar-height');
  });
});
