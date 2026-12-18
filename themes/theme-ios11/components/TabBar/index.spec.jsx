/* eslint-disable react/prop-types */
import {
  render as renderComponent, screen, act, fireEvent, within,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { getCartProductCount } from '@shopgate/pwa-common-commerce/cart/selectors';
import { getFavoritesCount } from '@shopgate/pwa-common-commerce/favorites/selectors';
import { getShowWishlistItemsCountBadge } from '@shopgate/engage/settings/selectors/shopSettings';
import { hasNewServices } from '@shopgate/engage/core/helpers/environment';
import portalCollection from '@shopgate/pwa-common/helpers/portals/portalCollection';
import { setCSSCustomProp } from '@shopgate/engage/styles/helpers';
import { useElementSize } from '@shopgate/engage/core/hooks';
import { UIEvents } from '@shopgate/engage/core/events';
import { PREVIEW_STYLING_APPLIED_EVENT } from '@shopgate/engage/admin-preview/constants';
import { SurroundPortals } from '@shopgate/engage/components';
import { OPEN_CATEGORY_DRAWER, registerNavigationAction } from '@shopgate/engage/navigation';
import {
  TAB_HOME,
  TAB_BROWSE,
  TAB_CART,
  TAB_MORE,
  TAB_FAVORITES,
  HIDE_TAB_BAR,
  TAB_BAR,
  TAB_BAR_CART_AFTER,
  TAB_BAR_CART_BEFORE,
  TAB_BAR_CART,
  TAB_BAR_BROWSE_BEFORE,
  TAB_BAR_BROWSE,
  TAB_BAR_BROWSE_AFTER,
  TAB_BAR_FAVORITES_BEFORE,
  TAB_BAR_FAVORITES,
  TAB_BAR_FAVORITES_AFTER,
  TAB_BAR_HOME_BEFORE,
  TAB_BAR_HOME,
  TAB_BAR_HOME_AFTER,
} from './constants';
import TabBarActionComponent from './components/TabBarAction';
import { useShowFavoritesCounter } from './components/FavoritesIconBadge/hooks';
import { tabs } from './helpers/getTabActionComponentForType';
import {
  useIsAndroidStyle,
  useIsShrunkByKeyboard,
  useSideBar,
  useTabBarItems,
  useTabBarSettings,
  useTabBarScrollObserver,
} from './hooks';
import TabBar from './index';

const mockNavigate = jest.fn(params => ({
  type: 'NAVIGATE',
  params,
}));

jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: jest.fn(({ children }) => children),
  I18n: { Text: ({ string }) => string },
  Badge: jest.requireActual('react').forwardRef(({ count }, ref) => (count ? <span ref={ref}>{count}</span> : null)),
}));
jest.mock('@shopgate/engage/navigation/actions', () => ({ CORE_NAVIGATION_ACTIONS: {} }));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useElementSize: jest.fn(),
}));
jest.mock('@shopgate/engage/styles/helpers', () => ({
  ...jest.requireActual('@shopgate/engage/styles/helpers'),
  setCSSCustomProp: jest.fn(),
}));
jest.mock('@shopgate/engage/icons/helpers', () => ({
  ...jest.requireActual('@shopgate/engage/icons/helpers'),
  resolveIcon: name => (['star', 'card-icon'].includes(name) ? {} : null),
}));
jest.mock('@shopgate/engage/icons/components/ThemeIcon', () => ({
  __esModule: true,
  default: ({ name }) => <svg data-icon={name} />,
}));
jest.mock('./connector', () => Component => Component);
jest.mock('./hooks', () => ({
  useIsAndroidStyle: jest.fn(),
  useTabBarSettings: jest.fn(),
  useTabBarScrollObserver: jest.fn(),
  useTabBarItems: jest.fn(),
  useSideBar: jest.fn(),
  useIsShrunkByKeyboard: jest.fn(),
}));
jest.mock('./components/actions', () => ({
  navigate: params => mockNavigate(params),
}));
jest.mock('@shopgate/pwa-common-commerce/cart/selectors', () => ({
  ...jest.requireActual('@shopgate/pwa-common-commerce/cart/selectors'),
  getCartProductCount: jest.fn(() => 0),
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/selectors', () => ({
  ...jest.requireActual('@shopgate/pwa-common-commerce/favorites/selectors'),
  getFavoritesCount: jest.fn(() => 0),
}));
jest.mock('@shopgate/engage/settings/selectors/shopSettings', () => ({
  ...jest.requireActual('@shopgate/engage/settings/selectors/shopSettings'),
  getShowWishlistItemsCountBadge: jest.fn(() => true),
}));
jest.mock('@shopgate/engage/core/helpers/environment', () => ({
  ...jest.requireActual('@shopgate/engage/core/helpers/environment'),
  hasNewServices: jest.fn(() => false),
}));
jest.mock('./components/FavoritesIconBadge/hooks', () => ({
  useShowFavoritesCounter: jest.fn(() => true),
}));

const mockStore = configureStore();
let store;

/**
 * Renders a component within a redux store.
 * @param {JSX.Element} ui The component.
 * @returns {Object} The render result.
 */
const render = ui => renderComponent(ui, {
  wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
});

const allTabs = [TAB_HOME, TAB_BROWSE, TAB_CART, TAB_FAVORITES, TAB_MORE];

const item = (action, icon = '') => ({
  action,
  icon,
  link: '',
});

const defaultItems = allTabs.map(action => item(action));

const props = {
  path: '/',
  modalCount: 0,
};

let mockCardActive = false;
const mockCardClick = jest.fn();

registerNavigationAction('@shopgate/test/card', () => ({
  available: true,
  icon: '',
  label: 'card.action',
  onClick: mockCardClick,
  isActive: mockCardActive,
  badgeCount: 3,
}), {
  tabBar: {
    label: 'Card',
    icon: 'card-icon',
  },
});

/**
 * A legacy portal extension that adds a tab after the cart.
 * @param {Object} props The portal props.
 * @returns {JSX.Element}
 */
const CustomerCardPortal = ({ TabBarAction, path }) => (
  <TabBarAction label="Customer card" isHighlighted={path === '/card'} />
);

/**
 * Registers portal components.
 * @param {Object} targets The components by portal name.
 */
const registerPortals = (targets) => {
  const names = Object.keys(targets);
  portalCollection.registerPortals(Object.fromEntries(names.map(name => [`@shopgate/test/${name}`, targets[name]])));
  portalCollection.registerConfig(Object.fromEntries(names.map(name => [`@shopgate/test/${name}`, { target: name }])));
};

/**
 * Creates a portal component that records its props and renders nothing.
 * @returns {Function}
 */
const createPortalSpy = () => jest.fn(() => null);

/**
 * Returns the props a portal component received last, without the props of the Portal itself.
 * @param {Function} spy The portal component.
 * @returns {Object}
 */
const getPortalProps = (spy) => {
  const { name, children, ...portalProps } = spy.mock.calls[spy.mock.calls.length - 1][0];
  return portalProps;
};

const TAB_ITEM_PROPS = ['configuredIcon', 'portalsOnly', 'opensCategoryDrawer'];

const TAB_BAR_ACTION_DEFAULTS = {
  'aria-hidden': null,
  'aria-label': null,
  icon: null,
  onClick: null,
  tabIndex: null,
};

describe('<TabBar />', () => {
  /**
   * @returns {HTMLElement} The tab list, no matter if it's hidden.
   */
  const getTabList = () => screen.getByRole('tablist', { hidden: true });

  /**
   * @returns {string[]} The labels of the rendered tabs.
   */
  const getTabLabels = () => screen.getAllByRole('tab').map(tab => tab.textContent);

  beforeEach(() => {
    jest.clearAllMocks();
    store = mockStore({});
    getCartProductCount.mockReturnValue(0);
    getFavoritesCount.mockReturnValue(0);
    getShowWishlistItemsCountBadge.mockReturnValue(true);
    useShowFavoritesCounter.mockReturnValue(true);
    hasNewServices.mockReturnValue(false);
    useIsShrunkByKeyboard.mockReturnValue(false);
    mockCardActive = false;
    portalCollection.registerPortals({});
    portalCollection.registerConfig({});
    useTabBarSettings.mockReturnValue({});
    useTabBarItems.mockReturnValue(defaultItems);
    useElementSize.mockReturnValue({ height: 49 });
    useSideBar.mockReturnValue(null);
    useIsAndroidStyle.mockReturnValue(false);
  });

  it('should give the floating bar the Android bottom margin by the platform look', () => {
    useTabBarSettings.mockReturnValue({ variant: 'floating' });
    const { container, rerender } = render(<TabBar {...props} />);
    const tabBar = container.querySelector('.theme__tab-bar');

    expect(tabBar.className).not.toMatch(/tabBarFloatingAndroid/);

    useIsAndroidStyle.mockReturnValue(true);
    rerender(<TabBar {...props} path="/other" />);

    expect(tabBar.className).toMatch(/tabBarFloatingAndroid/);
  });

  it('should render when visible', () => {
    render(<TabBar {...props} />);

    expect(screen.getByRole('tablist')).toBeVisible();
    expect(getTabLabels()).toEqual(allTabs.map(type => `tab_bar.${type}`));
    expect(useTabBarScrollObserver).toHaveBeenCalledWith(true);
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '49px');
  });

  it('should not be visible when invisible', () => {
    render(<TabBar {...props} isVisible={false} />);

    expect(getTabList()).not.toBeVisible();
    expect(useTabBarScrollObserver).toHaveBeenCalledWith(false);
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '0px');
  });

  it('should be hidden while the keyboard shrinks the page', () => {
    useIsShrunkByKeyboard.mockReturnValue(true);
    const { rerender } = render(<TabBar {...props} />);
    expect(getTabList()).not.toBeVisible();

    useIsShrunkByKeyboard.mockReturnValue(false);
    rerender(<TabBar {...props} path="/other" />);
    expect(getTabList()).toBeVisible();
  });

  it('should not hide on scroll in the cart', () => {
    render(<TabBar {...props} activeTab={TAB_CART} path="/cart" />);

    expect(useTabBarScrollObserver).toHaveBeenCalledWith(false);
  });

  it('should show a scrolled out tab bar again after a route change', () => {
    useTabBarSettings.mockReturnValue({
      hideOnScroll: true,
      transition: 'slide',
    });
    const { container, rerender } = render(<TabBar {...props} path="/item/1" />);
    const tabBar = container.querySelector('.theme__tab-bar__container');

    act(() => { UIEvents.emit(HIDE_TAB_BAR, { scroll: true }); });
    expect(tabBar).toHaveClass('transition-hidden');

    rerender(<TabBar {...props} path="/cart" />);
    expect(tabBar).toHaveClass('transition-visible');
  });

  it.each(allTabs)('should highlight the active tab "%s"', (activeTab) => {
    render(<TabBar {...props} activeTab={activeTab} />);

    expect(screen.getAllByRole('tab', { selected: true })).toHaveLength(1);
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(`tab_bar.${activeTab}`);
  });

  it('should not highlight a tab without an active tab', () => {
    render(<TabBar {...props} />);

    expect(screen.queryByRole('tab', { selected: true })).not.toBeInTheDocument();
  });

  it('should be hidden from assistive technology while a modal is open', () => {
    const { rerender } = render(<TabBar {...props} modalCount={1} />);

    expect(getTabList()).toHaveAttribute('aria-hidden', 'true');

    rerender(<TabBar {...props} modalCount={0} />);

    expect(getTabList()).toHaveAttribute('aria-hidden', 'false');
  });

  it('should hide and show via the static methods', () => {
    render(<TabBar {...props} />);

    act(() => { TabBar.hide(); });
    expect(getTabList()).not.toBeVisible();
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '0px');

    act(() => { TabBar.show(); });
    expect(getTabList()).toBeVisible();
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '49px');
  });

  it('should only show a disabled tab bar when forced', () => {
    render(<TabBar {...props} isEnabled={false} isVisible={false} />);

    act(() => { TabBar.show(); });
    expect(getTabList()).not.toBeVisible();

    act(() => { TabBar.show(true); });
    expect(getTabList()).toBeVisible();
  });

  it('should apply the variant of the settings', () => {
    const { container, rerender } = render(<TabBar {...props} />);
    const tabBar = container.querySelector('.theme__tab-bar__container');

    expect(tabBar).toHaveClass('variant-fixed', 'variant-docked');
    expect(tabBar).not.toHaveClass('variant-floating');

    useTabBarSettings.mockReturnValue({ variant: 'floating' });
    rerender(<TabBar {...props} path="/other" />);

    expect(tabBar).toHaveClass('variant-floating');
    expect(tabBar).not.toHaveClass('variant-fixed', 'variant-docked');
  });

  it('should stand as the fixed variant in a status column on the right', () => {
    useSideBar.mockReturnValue('right');
    useTabBarSettings.mockReturnValue({
      variant: 'floating',
      hideOnScroll: true,
    });

    const { container } = render(<TabBar {...props} />);
    const tabBar = container.querySelector('.theme__tab-bar__container');

    expect(tabBar).toHaveClass('variant-fixed', 'transition-none');
    expect(tabBar).toHaveAttribute('data-border');
    expect(useTabBarScrollObserver).toHaveBeenCalledWith(false);
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '0px');
    expect(getTabList()).toHaveAttribute('aria-orientation', 'vertical');
  });

  it('should report the color of the status column while it covers the column', () => {
    document.documentElement.style.setProperty('--sg-components-tabBar-background', '#ffffff');
    const updateStatusColumn = jest.fn();
    useSideBar.mockReturnValue('right');
    const { rerender } = render(<TabBar {...props} updateStatusColumn={updateStatusColumn} />);

    expect(updateStatusColumn).toHaveBeenLastCalledWith('#ffffff');

    rerender(<TabBar {...props} updateStatusColumn={updateStatusColumn} isVisible={false} />);
    expect(updateStatusColumn).toHaveBeenLastCalledWith(null);

    rerender(<TabBar {...props} updateStatusColumn={updateStatusColumn} />);
    expect(updateStatusColumn).toHaveBeenLastCalledWith('#ffffff');

    useSideBar.mockReturnValue(null);
    rerender(<TabBar {...props} updateStatusColumn={updateStatusColumn} path="/other" />);
    expect(updateStatusColumn).toHaveBeenLastCalledWith(null);

    document.documentElement.style.removeProperty('--sg-components-tabBar-background');
  });

  it('should report the color of the status column again after the theme editor changed it', () => {
    const { style } = document.documentElement;
    style.setProperty('--sg-components-tabBar-background', '#ffffff');
    const updateStatusColumn = jest.fn();
    useSideBar.mockReturnValue('right');
    render(<TabBar {...props} updateStatusColumn={updateStatusColumn} />);
    expect(updateStatusColumn).toHaveBeenLastCalledWith('#ffffff');

    style.setProperty('--sg-components-tabBar-background', '#000000');
    act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });
    expect(updateStatusColumn).toHaveBeenLastCalledWith('#000000');

    style.removeProperty('--sg-components-tabBar-background');
  });

  it('should report the page background as the column color with the iOS style', () => {
    const { style } = document.documentElement;
    style.setProperty('--sg-components-tabBar-background', '#ffffff');
    style.setProperty('--sg-palette-background-default', '#000000');
    const updateStatusColumn = jest.fn();
    useSideBar.mockReturnValue('right');
    useTabBarSettings.mockReturnValue({
      style: 'ios',
      variant: 'floating',
    });
    render(<TabBar {...props} updateStatusColumn={updateStatusColumn} />);

    expect(updateStatusColumn).toHaveBeenLastCalledWith('#000000');

    style.removeProperty('--sg-components-tabBar-background');
    style.removeProperty('--sg-palette-background-default');
  });

  it('should follow the border setting of the fixed variant in a status column', () => {
    useSideBar.mockReturnValue('right');
    useTabBarSettings.mockReturnValue({ fixed: { borderEnabled: false } });

    const { container } = render(<TabBar {...props} />);

    expect(container.querySelector('.theme__tab-bar__container')).not.toHaveAttribute('data-border');
  });

  it('should stay at the bottom with a status column on the left', () => {
    useSideBar.mockReturnValue('left');

    const { container } = render(<TabBar {...props} />);

    expect(container.querySelector('.theme__tab-bar__container')).not.toHaveAttribute('data-border');
    expect(setCSSCustomProp).toHaveBeenLastCalledWith('--tabbar-height', '49px');
    expect(getTabList()).not.toHaveAttribute('aria-orientation');
  });

  describe('system standard', () => {
    const TAB_WIDTH = 60;

    /**
     * Places the tabs next to each other, since jsdom has no layout.
     * @returns {Object} The box of the element.
     */
    function getTestRect() {
      const index = Array.from(document.querySelectorAll('[role="tab"]')).indexOf(this);
      const left = 21 + Math.max(index, 0) * TAB_WIDTH;

      return {
        left,
        top: 600,
        right: left + TAB_WIDTH,
        bottom: 654,
        width: TAB_WIDTH,
        height: 54,
      };
    }

    /**
     * @returns {HTMLElement|null} The highlight.
     */
    const getHighlight = () => getTabList().querySelector('.theme__tab-bar__highlight');

    let resizeObservers;

    beforeEach(() => {
      resizeObservers = [];
      window.ResizeObserver = jest.fn((callback) => {
        const observer = {
          callback,
          observe: jest.fn(),
          disconnect: jest.fn(),
        };
        resizeObservers.push(observer);
        return observer;
      });
      jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(getTestRect);
      useTabBarSettings.mockReturnValue({
        style: 'ios',
        variant: 'floating',
        hideOnScroll: true,
      });
    });

    afterEach(() => {
      Element.prototype.getBoundingClientRect.mockRestore();
      delete window.ResizeObserver;
    });

    it.each([
      ['individual', 'fixed'],
      ['ios', 'floating'],
      ['android', 'fixed'],
    ])('should expose the style "%s" with the variant "%s"', (style, variant) => {
      useTabBarSettings.mockReturnValue({
        style,
        variant,
      });
      const { container } = render(<TabBar {...props} activeTab={TAB_HOME} />);

      expect(getTabList()).toHaveAttribute('data-tab-bar-style', style);
      expect(container.querySelector('.theme__tab-bar__container')).toHaveClass(`variant-${variant}`);
      expect(getHighlight() !== null).toBe(style !== 'individual');
    });

    it('should move the same highlight to the active tab and remove it without one', () => {
      const { rerender } = render(<TabBar {...props} activeTab={TAB_HOME} />);
      const highlight = getHighlight();

      expect(highlight).toHaveStyle({ transform: 'translate(0px, 0px)' });
      expect(highlight).toHaveAttribute('aria-hidden', 'true');

      rerender(<TabBar {...props} activeTab={TAB_CART} />);
      expect(getHighlight()).toBe(highlight);
      expect(highlight).toHaveStyle({ transform: `translate(${2 * TAB_WIDTH}px, 0px)` });

      rerender(<TabBar {...props} activeTab={null} />);
      expect(getHighlight()).not.toBeInTheDocument();
    });

    describe('pressing', () => {
      const TAB_VAR = x => `translate(var(--tab-bar-drag-x, ${x}px), var(--tab-bar-drag-y, 0px))`;

      /**
       * Fires a pointer event. The PointerEvent of jsdom has no position.
       * @param {string} type The event type.
       * @param {HTMLElement} target The target.
       * @param {number} clientX The horizontal position.
       * @param {number} pointerId The id of the pointer.
       */
      const firePointer = (type, target, clientX, pointerId = 1) => {
        const event = new MouseEvent(type, {
          bubbles: true,
          clientX,
          clientY: 620,
        });
        event.pointerId = pointerId;
        event.isPrimary = pointerId === 1;
        fireEvent(target, event);
      };

      let clicks;
      let rerender;
      let unmount;

      beforeEach(() => {
        jest.useFakeTimers();
        ({ rerender, unmount } = render(<TabBar {...props} activeTab={TAB_HOME} />));
        clicks = screen.getAllByRole('tab').map(tab => jest.spyOn(tab, 'click').mockImplementation());
      });

      afterEach(() => {
        jest.useRealTimers();
      });

      it('should move the highlight to a pressed tab and back after the release', () => {
        const cart = screen.getAllByRole('tab')[2];

        firePointer('pointerdown', cart.firstChild, 170);
        expect(getHighlight().style.transform).toBe(TAB_VAR(2 * TAB_WIDTH));
        expect(cart).toHaveAttribute('data-pressed');

        firePointer('pointermove', cart, 174);
        firePointer('pointerup', cart, 174);
        expect(getHighlight().style.transform).toBe(TAB_VAR(2 * TAB_WIDTH));
        expect(clicks[2]).not.toHaveBeenCalled();

        act(() => { jest.runAllTimers(); });
        expect(clicks[2]).toHaveBeenCalledTimes(1);
        expect(getHighlight()).toHaveStyle({ transform: 'translate(0px, 0px)' });
        expect(cart).not.toHaveAttribute('data-pressed');
      });

      it('should remove the release animations when they end', () => {
        const cart = screen.getAllByRole('tab')[2];

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        expect(getHighlight()).toHaveAttribute('data-settling');

        fireEvent.animationEnd(getHighlight());
        expect(getHighlight()).not.toHaveAttribute('data-settling');
        expect(getTabList()).toHaveAttribute('data-settling');

        fireEvent.animationEnd(getTabList());
        expect(getTabList()).not.toHaveAttribute('data-settling');
      });

      it.each([
        ['stays inactive', TAB_HOME],
        ['becomes active', TAB_CART],
      ])('should not replay the release animations of a hidden tab bar when the tab %s', (_, activeTab) => {
        const cart = screen.getAllByRole('tab')[2];

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        act(() => { jest.advanceTimersByTime(300); });
        rerender(<TabBar {...props} activeTab={activeTab} path="/other" isVisible={false} />);
        expect(getTabList()).toHaveAttribute('data-settling');

        act(() => { jest.advanceTimersByTime(2000); });
        rerender(<TabBar {...props} activeTab={activeTab} path="/" />);
        expect(getTabList()).not.toHaveAttribute('data-settling');
        expect(getHighlight()).not.toHaveAttribute('data-settling');
      });

      it('should release the active tab as soon as it was opened again', () => {
        const [home] = screen.getAllByRole('tab');

        firePointer('pointerdown', home, 50);
        firePointer('pointerup', home, 50);
        expect(home).toHaveAttribute('data-pressed');

        act(() => { jest.advanceTimersByTime(200); });
        expect(clicks[0]).toHaveBeenCalledTimes(1);
        expect(home).not.toHaveAttribute('data-pressed');
        expect(getTabList()).toHaveAttribute('data-settling');
        expect(getHighlight()).toHaveAttribute('data-settling');

        rerender(<TabBar {...props} activeTab={null} path="/item/1" />);
        expect(getHighlight()).not.toBeInTheDocument();
      });

      it('should keep the click of the browser after a press away from the tab', () => {
        const cart = screen.getAllByRole('tab')[2];
        const click = {
          clientX: 170,
          clientY: 620,
        };

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        fireEvent.click(cart, {
          ...click,
          detail: 1,
        });
        expect(mockNavigate).not.toHaveBeenCalled();

        act(() => { jest.advanceTimersByTime(2000); });
        fireEvent.click(cart, {
          ...click,
          detail: 1,
        });
        expect(mockNavigate).toHaveBeenCalledTimes(1);
      });

      it('should ignore a second finger during a press', () => {
        const [, browse, cart] = screen.getAllByRole('tab');

        firePointer('pointerdown', browse, 121);
        firePointer('pointerdown', cart, 170, 2);
        expect(browse).toHaveAttribute('data-pressed');
        expect(cart).not.toHaveAttribute('data-pressed');

        firePointer('pointermove', cart, 170, 2);
        expect(getHighlight()).not.toHaveAttribute('data-dragging');
        expect(browse).toHaveAttribute('data-pressed');

        firePointer('pointerup', cart, 170, 2);
        act(() => { jest.advanceTimersByTime(500); });
        expect(browse).toHaveAttribute('data-pressed');
        clicks.forEach(click => expect(click).not.toHaveBeenCalled());

        firePointer('pointerup', browse, 121);
        act(() => { jest.advanceTimersByTime(500); });
        expect(clicks[1]).toHaveBeenCalledTimes(1);
      });

      it('should only open the second tab after two quick taps', () => {
        const [, browse, cart] = screen.getAllByRole('tab');

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        act(() => { jest.advanceTimersByTime(100); });
        firePointer('pointerdown', browse, 121);
        firePointer('pointerup', browse, 121);
        act(() => { jest.runAllTimers(); });

        expect(clicks[2]).not.toHaveBeenCalled();
        expect(clicks[1]).toHaveBeenCalledTimes(1);
      });

      it('should not open a tab after the tab bar was removed', () => {
        const cart = screen.getAllByRole('tab')[2];

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        unmount();
        expect(jest.getTimerCount()).toBe(0);

        act(() => { jest.runAllTimers(); });
        expect(clicks[2]).not.toHaveBeenCalled();
      });

      it('should keep the highlight at a pressed tab until it is active', () => {
        const cart = screen.getAllByRole('tab')[2];

        firePointer('pointerdown', cart, 170);
        firePointer('pointerup', cart, 170);
        rerender(<TabBar {...props} activeTab={TAB_BROWSE} path="/browse" />);
        act(() => { jest.advanceTimersByTime(1000); });
        expect(clicks[2]).toHaveBeenCalledTimes(1);
        expect(getHighlight().style.transform).toBe(TAB_VAR(2 * TAB_WIDTH));

        rerender(<TabBar {...props} activeTab={TAB_CART} path="/cart" />);
        expect(getHighlight()).toHaveStyle({ transform: `translate(${2 * TAB_WIDTH}px, 0px)` });
        expect(cart).not.toHaveAttribute('data-pressed');
      });

      it('should follow the pointer and open the tab it is released on', () => {
        const [home, browse, cart] = screen.getAllByRole('tab');

        firePointer('pointerdown', home, 50);
        firePointer('pointermove', home, 121);
        act(() => { jest.advanceTimersByTime(500); });
        expect(getHighlight().style.getPropertyValue('--tab-bar-drag-x')).toBe('70px');
        expect(getHighlight().style.getPropertyValue('--tab-bar-scale')).not.toBe('1 1');

        act(() => { jest.advanceTimersByTime(2000); });
        expect(getHighlight().style.getPropertyValue('--tab-bar-scale')).toBe('1 1');
        expect(browse).toHaveAttribute('data-pressed');

        firePointer('pointermove', home, 170);
        expect(browse).not.toHaveAttribute('data-pressed');
        expect(cart).toHaveAttribute('data-pressed');

        firePointer('pointerup', home, 170);
        expect(getHighlight().style.getPropertyValue('--tab-bar-drag-x')).toBe('');
        expect(getHighlight()).not.toHaveAttribute('data-dragging');

        expect(fireEvent.click(home, { detail: 1 })).toBe(false);
        expect(fireEvent.click(home)).toBe(true);

        act(() => { jest.runAllTimers(); });
        expect(clicks[2]).toHaveBeenCalledTimes(1);
      });

      it('should not open a tab when dragging is cancelled', () => {
        const [home] = screen.getAllByRole('tab');

        firePointer('pointerdown', home, 50);
        firePointer('pointermove', home, 170);
        firePointer('pointercancel', home, 170);
        expect(getHighlight()).not.toHaveAttribute('data-dragging');
        act(() => { jest.runAllTimers(); });

        clicks.forEach(click => expect(click).not.toHaveBeenCalled());
        expect(getHighlight()).toHaveStyle({ transform: 'translate(0px, 0px)' });
      });
    });

    it('should highlight the tab of a portal extension', () => {
      registerPortals({ [TAB_BAR_CART_AFTER]: CustomerCardPortal });
      useTabBarItems.mockReturnValue([item('home'), item('cart')]);
      render(<TabBar {...props} path="/card" />);

      expect(getHighlight()).toHaveStyle({ transform: `translate(${2 * TAB_WIDTH}px, 0px)` });
    });

    it('should highlight the active tab of a registered action', () => {
      mockCardActive = true;
      useTabBarItems.mockReturnValue([item('home'), item('@shopgate/test/card')]);
      render(<TabBar {...props} />);

      expect(getHighlight()).toHaveStyle({ transform: `translate(${TAB_WIDTH}px, 0px)` });
    });

    it('should follow the active tab when an item is added before it', () => {
      useTabBarItems.mockReturnValue([item('home'), item('cart')]);
      const { rerender } = render(<TabBar {...props} activeTab={TAB_CART} />);
      expect(getHighlight()).toHaveStyle({ transform: `translate(${TAB_WIDTH}px, 0px)` });

      useTabBarItems.mockReturnValue([item('home'), item('browse'), item('cart')]);
      rerender(<TabBar {...props} activeTab={TAB_CART} path="/other" />);
      expect(getHighlight()).toHaveStyle({ transform: `translate(${2 * TAB_WIDTH}px, 0px)` });
    });

    it('should measure the active tab again when its size changes', () => {
      render(<TabBar {...props} activeTab={TAB_HOME} />);
      const [home] = screen.getAllByRole('tab');
      const { callback, observe } = resizeObservers[resizeObservers.length - 1];

      expect(observe).toHaveBeenCalledWith(getTabList());
      expect(observe).toHaveBeenCalledWith(home);

      Element.prototype.getBoundingClientRect.mockImplementation(() => ({
        left: 0,
        top: 0,
        width: 80,
        height: 54,
      }));
      act(() => { callback(); });

      expect(getHighlight()).toHaveStyle({ width: '80px' });
    });

    it('should have no highlight while the tab bar is not displayed', () => {
      Element.prototype.getBoundingClientRect.mockImplementation(() => ({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
      }));
      render(<TabBar {...props} activeTab={TAB_HOME} />);

      expect(getHighlight()).not.toBeInTheDocument();
    });

    it('should only take taps on the glass bar', () => {
      const { container } = render(<TabBar {...props} />);

      expect(getComputedStyle(container.querySelector('.theme__tab-bar__container')).pointerEvents).toBe('none');
      expect(getComputedStyle(getTabList()).pointerEvents).toBe('auto');
    });

    it('should fade the glass bar instead of its container', () => {
      const { container } = render(<TabBar {...props} />);
      const tabBar = container.querySelector('.theme__tab-bar__container');

      act(() => { UIEvents.emit(HIDE_TAB_BAR, { scroll: true }); });

      expect(tabBar).toHaveClass('transition-hidden');
      expect(getComputedStyle(tabBar).opacity).not.toBe('0');
      expect(getComputedStyle(getTabList()).opacity).toBe('0');
      expect(getComputedStyle(getTabList()).pointerEvents).toBe('none');
    });

    it('should ignore the transitions of the highlight and the tabs', () => {
      const { container } = render(<TabBar {...props} activeTab={TAB_HOME} />);
      const tabBar = container.querySelector('.theme__tab-bar__container');

      act(() => { UIEvents.emit(HIDE_TAB_BAR, { scroll: true }); });
      fireEvent.transitionEnd(getHighlight());
      fireEvent.transitionEnd(screen.getAllByRole('tab', { hidden: true })[0]);
      expect(tabBar).toHaveClass('visible');

      fireEvent.transitionEnd(getTabList());
      expect(tabBar).toHaveClass('hidden');
    });

    it('should stand upright in a status column on the right', () => {
      useSideBar.mockReturnValue('right');
      const { container } = render(<TabBar {...props} activeTab={TAB_HOME} />);
      const tabBar = container.querySelector('.theme__tab-bar__container');

      expect(tabBar).toHaveClass('variant-floating', 'transition-none');
      expect(tabBar).toHaveAttribute('data-border');
      expect(getTabList()).toHaveAttribute('aria-orientation', 'vertical');
      expect(getHighlight()).toBeInTheDocument();
    });

    it('should not update the state after it was removed', () => {
      const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
      const { unmount } = render(<TabBar {...props} activeTab={TAB_HOME} />);

      unmount();

      expect(consoleError).not.toHaveBeenCalled();
      consoleError.mockRestore();
    });
  });

  it('should render the configured items in their order with the tab labels', () => {
    useTabBarItems.mockReturnValue([item('home'), item('more'), item('cart')]);

    render(<TabBar {...props} />);

    expect(getTabLabels()).toEqual(['tab_bar.home', 'tab_bar.more', 'tab_bar.cart']);
  });

  it('should call navigate with the tab path when a tab is clicked', () => {
    render(<TabBar {...props} />);

    fireEvent.click(screen.getAllByRole('tab')[1]);

    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/browse' });
  });

  it('should pass the resolved items to the tab bar portals', () => {
    const items = [item('home'), item('categoryDrawer'), item('@shopgate/test/card')];
    useTabBarItems.mockReturnValue(items);

    render(<TabBar {...props} activeTab={TAB_HOME} />);

    const [{ portalProps }] = SurroundPortals.mock.calls
      .find(([{ portalName }]) => portalName === TAB_BAR);

    expect(portalProps).toEqual({
      tabs,
      isVisible: true,
      activeTab: TAB_HOME,
      path: '/',
      items,
    });
  });

  it('should render the merchant icon instead of the default icon', () => {
    useTabBarItems.mockReturnValue([item('home', 'star'), item('cart', 'unknown')]);

    render(<TabBar {...props} />);
    const [home, cart] = screen.getAllByRole('tab');

    expect(home.querySelector('svg[data-icon="star"]')).toBeInTheDocument();
    expect(cart.querySelector('svg[data-icon="star"]')).not.toBeInTheDocument();
    expect(cart.querySelector('svg')).toBeInTheDocument();
  });

  it('should open the category drawer from a categoryDrawer item, highlighted like Browse', () => {
    const handleOpen = jest.fn();
    UIEvents.addListener(OPEN_CATEGORY_DRAWER, handleOpen);
    useTabBarItems.mockReturnValue([item('home'), item('categoryDrawer')]);

    render(<TabBar {...props} activeTab={TAB_BROWSE} />);
    const tab = screen.getByRole('tab', { selected: true });
    fireEvent.click(tab);
    UIEvents.removeListener(OPEN_CATEGORY_DRAWER, handleOpen);

    expect(tab).toHaveTextContent('tab_bar.browse');
    expect(handleOpen).toHaveBeenCalledTimes(1);
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('should render the after portal of a deleted Cart at the end', () => {
    registerPortals({ [TAB_BAR_CART_AFTER]: CustomerCardPortal });
    useTabBarItems.mockReturnValue([item('home'), item('browse'), item('more')]);

    render(<TabBar {...props} path="/card" />);

    expect(getTabLabels()).toEqual(['tab_bar.home', 'tab_bar.browse', 'tab_bar.more', 'Customer card']);
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Customer card');
  });

  it('should render the after portal of the Cart next to it while Cart is configured', () => {
    registerPortals({ [TAB_BAR_CART_AFTER]: CustomerCardPortal });
    useTabBarItems.mockReturnValue([item('home'), item('cart'), item('more')]);

    render(<TabBar {...props} />);

    expect(getTabLabels()).toEqual(['tab_bar.home', 'tab_bar.cart', 'Customer card', 'tab_bar.more']);
  });

  it('should render a registered extension item, highlighted while its action is active', () => {
    useTabBarItems.mockReturnValue([item('home'), item('@shopgate/test/card')]);

    const { rerender } = render(<TabBar {...props} />);
    const card = screen.getAllByRole('tab')[1];

    expect(card).toHaveTextContent('Card');
    expect(card).toHaveTextContent('3');
    expect(card).toHaveAttribute('aria-selected', 'false');

    fireEvent.click(card);
    expect(mockCardClick).toHaveBeenCalledTimes(1);

    mockCardActive = true;
    rerender(<TabBar {...props} path="/card" />);

    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Card');
  });

  it('should pass the legacy props to the cart portals', () => {
    const before = createPortalSpy();
    const main = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_CART_BEFORE]: before,
      [TAB_BAR_CART]: main,
      [TAB_BAR_CART_AFTER]: after,
    });
    useTabBarItems.mockReturnValue([item('home'), item('cart', 'star')]);

    render(<TabBar {...props} activeTab={TAB_CART} path="/cart" />);
    const expected = {
      ...TAB_BAR_ACTION_DEFAULTS,
      type: TAB_CART,
      label: 'tab_bar.cart',
      isHighlighted: true,
      path: '/cart',
      historyPush: expect.any(Function),
      cartProductCount: 0,
    };

    expect(getPortalProps(before)).toEqual(expected);
    expect(getPortalProps(main)).toEqual({
      ...expected,
      TabBarAction: TabBarActionComponent,
    });
    expect(getPortalProps(after)).toEqual({
      ...expected,
      TabBarAction: TabBarActionComponent,
    });
    [before, main, after].forEach((spy) => {
      TAB_ITEM_PROPS.forEach((name) => {
        expect(getPortalProps(spy)).not.toHaveProperty(name);
      });
    });
  });

  it('should pass the legacy props to the browse portals of a categoryDrawer item', () => {
    const before = createPortalSpy();
    const main = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_BROWSE_BEFORE]: before,
      [TAB_BAR_BROWSE]: main,
      [TAB_BAR_BROWSE_AFTER]: after,
    });
    useTabBarItems.mockReturnValue([item('home'), item('categoryDrawer')]);

    render(<TabBar {...props} />);
    const expected = {
      ...TAB_BAR_ACTION_DEFAULTS,
      type: TAB_BROWSE,
      label: 'tab_bar.browse',
      isHighlighted: false,
      path: '/',
      historyPush: expect.any(Function),
      TabBarAction: TabBarActionComponent,
    };

    [before, main, after].forEach((spy) => {
      expect(spy).toHaveBeenCalledTimes(1);
      expect(getPortalProps(spy)).toEqual(expected);
      TAB_ITEM_PROPS.forEach((name) => {
        expect(getPortalProps(spy)).not.toHaveProperty(name);
      });
    });
  });

  it('should not render the browse portals again for a categoryDrawer item', () => {
    registerPortals({ [TAB_BAR_BROWSE_AFTER]: CustomerCardPortal });
    useTabBarItems.mockReturnValue([item('home'), item('categoryDrawer'), item('more')]);

    render(<TabBar {...props} />);

    expect(getTabLabels()).toEqual(['tab_bar.home', 'tab_bar.browse', 'Customer card', 'tab_bar.more']);
  });

  it('should render the browse portals at the end without a browse item', () => {
    registerPortals({ [TAB_BAR_BROWSE_AFTER]: CustomerCardPortal });
    useTabBarItems.mockReturnValue([item('home'), item('more')]);

    render(<TabBar {...props} />);

    expect(getTabLabels()).toEqual(['tab_bar.home', 'tab_bar.more', 'Customer card']);
  });

  it.each([
    ['star', 'star'],
    ['', 'card-icon'],
    ['unknown', 'card-icon'],
  ])('should render the icon %j of a registered extension item as %s', (icon, iconName) => {
    useTabBarItems.mockReturnValue([item('home'), item('@shopgate/test/card', icon)]);

    render(<TabBar {...props} />);
    const card = screen.getAllByRole('tab')[1];

    expect(card.querySelector(`svg[data-icon="${iconName}"]`)).toBeInTheDocument();
    expect(card.querySelectorAll('svg')).toHaveLength(1);
  });

  it('should dispatch the navigate action through the historyPush of the portal props', () => {
    const main = createPortalSpy();
    registerPortals({ [TAB_BAR_CART]: main });

    render(<TabBar {...props} />);
    getPortalProps(main).historyPush({ pathname: '/cart' });

    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/cart' });
    expect(store.getActions()).toEqual([{
      type: 'NAVIGATE',
      params: { pathname: '/cart' },
    }]);
  });

  it('should pass the legacy props to the favorites portals', () => {
    const before = createPortalSpy();
    const main = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_FAVORITES_BEFORE]: before,
      [TAB_BAR_FAVORITES]: main,
      [TAB_BAR_FAVORITES_AFTER]: after,
    });
    useTabBarItems.mockReturnValue([item('home'), item('favorites', 'star')]);

    render(<TabBar {...props} activeTab={TAB_FAVORITES} path="/favorites" />);
    const expected = {
      ...TAB_BAR_ACTION_DEFAULTS,
      type: TAB_FAVORITES,
      label: 'tab_bar.favorites',
      isHighlighted: true,
      path: '/favorites',
      historyPush: expect.any(Function),
      favoritesCount: 0,
      showWishlistItemsCountBadge: true,
      widgetSettings: { showCounter: true },
      TabBarAction: TabBarActionComponent,
    };

    [before, main, after].forEach((spy) => {
      expect(getPortalProps(spy)).toEqual(expected);
      TAB_ITEM_PROPS.forEach((name) => {
        expect(getPortalProps(spy)).not.toHaveProperty(name);
      });
    });
  });

  it('should pass the legacy props to the home portals', () => {
    const before = createPortalSpy();
    const main = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_HOME_BEFORE]: before,
      [TAB_BAR_HOME]: main,
      [TAB_BAR_HOME_AFTER]: after,
    });

    render(<TabBar {...props} activeTab={TAB_HOME} />);
    const expected = {
      ...TAB_BAR_ACTION_DEFAULTS,
      type: TAB_HOME,
      label: 'tab_bar.home',
      isHighlighted: true,
      path: '/',
      historyPush: expect.any(Function),
      TabBarAction: TabBarActionComponent,
    };

    [before, main, after].forEach((spy) => {
      expect(getPortalProps(spy)).toEqual(expected);
      TAB_ITEM_PROPS.forEach((name) => {
        expect(getPortalProps(spy)).not.toHaveProperty(name);
      });
    });

    const { children } = main.mock.calls[main.mock.calls.length - 1][0];
    expect(children.props.historyPush).toBe(getPortalProps(main).historyPush);
  });

  it('should label the cart and favorites tabs with their counts', () => {
    getCartProductCount.mockReturnValue(2);

    render(<TabBar {...props} />);
    const [home, , cart, favorites] = screen.getAllByRole('tab');

    expect(home).not.toHaveAttribute('aria-label');
    expect(cart).toHaveAttribute('aria-label', 'tab_bar.cart. common.products: 2.');
    expect(within(cart).getByText('2')).toBeInTheDocument();
    expect(favorites).toHaveAttribute('aria-label', 'tab_bar.favorites. common.products: 0. ');
  });

  it('should render only the before and after portals without a tab when portalsOnly is set', () => {
    const before = createPortalSpy();
    const main = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_CART_BEFORE]: before,
      [TAB_BAR_CART]: main,
      [TAB_BAR_CART_AFTER]: after,
    });
    const Cart = tabs[TAB_CART];

    render(<Cart type={TAB_CART} label="tab_bar.cart" path="/" portalsOnly />);

    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(before).toHaveBeenCalled();
    expect(after).toHaveBeenCalled();
    expect(main).not.toHaveBeenCalled();
  });

  it('should render a working tab from the tabs map with the legacy props only', () => {
    getCartProductCount.mockReturnValue(3);
    const Cart = tabs[TAB_CART];

    render(<Cart type={TAB_CART} label="tab_bar.cart" isHighlighted path="/cart" />);
    const tab = screen.getByRole('tab', { selected: true });
    fireEvent.click(tab);

    expect(tab).toHaveTextContent('tab_bar.cart');
    expect(tab).toHaveAttribute('data-type', TAB_CART);
    expect(tab).toHaveAttribute('aria-label', 'tab_bar.cart. common.products: 3.');
    expect(within(tab).getByText('3')).toBeInTheDocument();
    expect(tab.querySelector('svg')).toBeInTheDocument();
    expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/cart' });
  });

  it.each([
    [false, true, false, 'tab_bar.favorites.  '],
    [true, false, true, 'tab_bar.favorites.  '],
    [true, true, false, 'tab_bar.favorites. common.products: 4. '],
    [false, false, true, 'tab_bar.favorites. common.products: 4. '],
  ])(
    'should label the favorites tab with new services %j, shop badge %j and configured counter %j as %j',
    (newServices, showWishlistItemsCountBadge, showConfiguredCounter, ariaLabel) => {
      hasNewServices.mockReturnValue(newServices);
      getShowWishlistItemsCountBadge.mockReturnValue(showWishlistItemsCountBadge);
      useShowFavoritesCounter.mockReturnValue(showConfiguredCounter);
      getFavoritesCount.mockReturnValue(4);
      useTabBarItems.mockReturnValue([item('favorites')]);

      render(<TabBar {...props} />);

      expect(screen.getByRole('tab')).toHaveAttribute('aria-label', ariaLabel);
    }
  );

  it('should render the favorites badge inside the favorites tab', () => {
    getFavoritesCount.mockReturnValue(5);
    useTabBarItems.mockReturnValue([item('home'), item('favorites')]);

    const { unmount } = render(<TabBar {...props} />);
    const [home, favorites] = screen.getAllByRole('tab');

    expect(within(favorites).getByText('5')).toBeInTheDocument();
    expect(within(home).queryByText('5')).not.toBeInTheDocument();

    unmount();
    getShowWishlistItemsCountBadge.mockReturnValue(false);
    render(<TabBar {...props} />);

    expect(within(screen.getAllByRole('tab')[1]).queryByText('5')).not.toBeInTheDocument();
  });

  it('should pass the props without TabBarAction to the cart before portal of a deleted Cart', () => {
    const before = createPortalSpy();
    const after = createPortalSpy();
    registerPortals({
      [TAB_BAR_CART_BEFORE]: before,
      [TAB_BAR_CART_AFTER]: after,
    });
    useTabBarItems.mockReturnValue([item('home')]);

    render(<TabBar {...props} />);
    const expected = {
      ...TAB_BAR_ACTION_DEFAULTS,
      type: TAB_CART,
      label: 'tab_bar.cart',
      isHighlighted: false,
      path: '/',
      historyPush: expect.any(Function),
      cartProductCount: 0,
    };

    expect(getPortalProps(before)).toEqual(expected);
    expect(getPortalProps(after)).toEqual({
      ...expected,
      TabBarAction: TabBarActionComponent,
    });
  });

  it('should not pass the portal props of the tab types to the tab buttons', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    getCartProductCount.mockReturnValue(1);
    getFavoritesCount.mockReturnValue(1);

    try {
      render(<TabBar {...props} />);
      const attributes = screen.getAllByRole('tab')
        .flatMap(tab => tab.getAttributeNames().map(name => name.toLowerCase()));

      [
        'cartproductcount',
        'favoritescount',
        'showwishlistitemscountbadge',
        'widgetsettings',
        'historypush',
        'path',
        'configuredicon',
        'portalsonly',
        'openscategorydrawer',
      ].forEach((name) => {
        expect(attributes).not.toContain(name);
      });
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('should not pass an own cartProductCount of a tab from the tabs map to the tab button', () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    getCartProductCount.mockReturnValue(2);
    const Cart = tabs[TAB_CART];

    try {
      render(<Cart type={TAB_CART} label="tab_bar.cart" path="/" cartProductCount={7} />);
      const tab = screen.getByRole('tab');

      expect(tab.getAttributeNames().map(name => name.toLowerCase())).not.toContain('cartproductcount');
      expect(tab).toHaveAttribute('aria-label', 'tab_bar.cart. common.products: 2.');
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });
});
/* eslint-enable react/prop-types */
