import reducer from './reducer';
import {
  enableTabBar,
  disableTabBar,
  showTabBar,
  hideTabBar,
  setTabLastRoute,
} from './actions';

describe('TabBar reducer', () => {
  const initialState = {
    enabled: true,
    visible: true,
    lastRoutes: {},
  };

  it('should prepare a default state as expected', () => {
    const state = reducer(undefined, { type: 'foo' });
    expect(state).toEqual(initialState);
  });

  describe('ENABLE_TAB_BAR', () => {
    it('should set the enabled state to true', () => {
      const result = reducer({
        ...initialState,
        enabled: false,
      }, enableTabBar());

      expect(result).toEqual({
        ...initialState,
        enabled: true,
      });
    });
  });

  describe('DISABLE_TAB_BAR', () => {
    it('should set the enabled state to false', () => {
      const result = reducer(initialState, disableTabBar());

      expect(result).toEqual({
        ...initialState,
        enabled: false,
      });
    });
  });

  describe('SHOW_TAB_BAR', () => {
    it('should set the visible state to true', () => {
      const result = reducer({
        ...initialState,
        visible: false,
      }, showTabBar());

      expect(result).toEqual({
        ...initialState,
        visible: true,
      });
    });
  });

  describe('HIDE_TAB_BAR', () => {
    it('should set the visible state to false', () => {
      const result = reducer(initialState, hideTabBar());

      expect(result).toEqual({
        ...initialState,
        visible: false,
      });
    });
  });

  describe('SET_TAB_LAST_ROUTE', () => {
    it('should store the route per tab', () => {
      const productRoute = {
        pathname: '/item/1',
        pattern: '/item/:productId',
        state: { title: 'Jacket' },
      };
      const first = reducer(initialState, setTabLastRoute('browse', productRoute));
      const second = reducer(first, setTabLastRoute('cart', { pathname: '/cart' }));

      expect(second.lastRoutes).toEqual({
        browse: productRoute,
        cart: { pathname: '/cart' },
      });
    });
  });
});
