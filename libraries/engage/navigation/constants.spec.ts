import { DEFAULT_TAB_BAR_ITEMS, NAVIGATION_PLACEMENTS } from './constants';

describe('DEFAULT_TAB_BAR_ITEMS', () => {
  it('is frozen', () => {
    expect(Object.isFrozen(DEFAULT_TAB_BAR_ITEMS)).toBe(true);
  });

  it('has frozen items', () => {
    DEFAULT_TAB_BAR_ITEMS.forEach((item) => {
      expect(Object.isFrozen(item)).toBe(true);
    });
  });
});

describe('NAVIGATION_PLACEMENTS', () => {
  it('lists the tab bar and the header buttons and is frozen', () => {
    expect(NAVIGATION_PLACEMENTS).toEqual(['tabBar', 'appBar']);
    expect(Object.isFrozen(NAVIGATION_PLACEMENTS)).toBe(true);
  });
});
