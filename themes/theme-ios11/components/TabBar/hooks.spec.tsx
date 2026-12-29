import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { FooterBarVariant, NavigationActionSettings } from '@shopgate/engage/settings/types/appSettings';
import { registerNavigationAction } from '@shopgate/engage/navigation/registry';
import type { NavigationActionHook } from '@shopgate/engage/navigation/types';
import { useScrollDirectionChange } from '@shopgate/engage/core/hooks';
import {
  resolveTabBarItems,
  useFooterBarLayout,
  useIsAndroidStyle,
  useIsShrunkByKeyboard,
  useSideBar,
  useTabBarItems,
  useTabBarScrollObserver,
  useTabBarSettings,
} from './hooks';

let mockTabBarVariant = 'fixed';
let mockTabBarStyle: string | undefined = 'individual';
let mockIsHydrated = true;
let mockIsAndroidOs = false;
let mockTabBarItems: NavigationActionSettings[] | undefined;

jest.mock('react-redux', () => ({ useSelector: (selector: () => unknown) => selector() }));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getAreAppSettingsHydrated: () => mockIsHydrated,
  getTabBarSettings: () => ({
    style: mockTabBarStyle,
    variant: mockTabBarVariant,
    transition: 'fade',
    hideOnScroll: false,
    showLabels: true,
    fixed: { borderEnabled: true },
  }),
  getTabBarItems: () => mockTabBarItems,
}));
jest.mock('@shopgate/engage/navigation/actions', () => ({
  CORE_NAVIGATION_ACTIONS: {
    openSearch: () => null,
    cart: () => null,
  },
}));
jest.mock('@shopgate/engage/core/helpers', () => ({
  get isAndroidOs() {
    return mockIsAndroidOs;
  },
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useWidgetSettings: () => ({}),
  useScrollDirectionChange: jest.fn(),
}));
jest.mock('@shopgate/engage', () => ({ themeConfig: { variables: {} } }));

/**
 * Renders the resolved layout as text.
 * @param props The component props.
 * @param props.variant The configured variant of the bar.
 * @param props.isWide Whether the page has its wide layout.
 * @returns The layout.
 */
const Layout = ({ variant, isWide }: { variant: FooterBarVariant; isWide?: boolean }) => {
  const layout = useFooterBarLayout(variant, isWide);
  return <span>{`${layout.variant} ${layout.gap}`}</span>;
};

/**
 * Runs the scroll observer of the tab bar.
 * @returns Nothing.
 */
const ScrollObserver = () => {
  useTabBarScrollObserver(true);
  return null;
};

/**
 * Renders the edge of the status column as text.
 * @returns The edge.
 */
const SideBar = () => <span>{useSideBar() ?? 'none'}</span>;

/**
 * Renders the platform look of the tab bar as text.
 * @returns The look.
 */
const AndroidStyle = () => <span>{useIsAndroidStyle() ? 'android' : 'ios'}</span>;

describe('useSideBar()', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-side-bar');
  });

  it('follows the data-side-bar attribute of the document element', () => {
    document.documentElement.setAttribute('data-side-bar', 'right');
    render(<SideBar />);

    const [[onMutation]] = (global as unknown as {
      mutationConstructorSpy: jest.Mock;
    }).mutationConstructorSpy.mock.calls.slice(-1);

    expect(screen.getByText('right')).toBeInTheDocument();

    act(() => {
      document.documentElement.removeAttribute('data-side-bar');
      onMutation();
    });
    expect(screen.getByText('none')).toBeInTheDocument();

    act(() => {
      document.documentElement.setAttribute('data-side-bar', 'right');
      onMutation();
    });
    expect(screen.getByText('right')).toBeInTheDocument();
  });
});

describe('useIsAndroidStyle()', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-preview-platform');
    mockIsAndroidOs = false;
  });

  it.each([
    [false, 'ios', 'android'],
    [true, 'android', 'ios'],
  ])('follows the previewed platform over Android %j', (isAndroid, own, previewed) => {
    mockIsAndroidOs = isAndroid;
    render(<AndroidStyle />);

    const [[onMutation]] = (global as unknown as {
      mutationConstructorSpy: jest.Mock;
    }).mutationConstructorSpy.mock.calls.slice(-1);

    expect(screen.getByText(own)).toBeInTheDocument();

    act(() => {
      document.documentElement.setAttribute('data-preview-platform', previewed);
      onMutation();
    });
    expect(screen.getByText(previewed)).toBeInTheDocument();
  });
});

describe('useTabBarScrollObserver()', () => {
  it('reports every scroll past the offset, since a route change shows the tab bar again', () => {
    render(<ScrollObserver />);

    expect(useScrollDirectionChange).toHaveBeenCalledWith(expect.objectContaining({
      onlyFireOnDirectionChange: false,
    }));
  });
});

describe('useTabBarSettings()', () => {
  /**
   * Renders the resolved settings as text.
   * @returns The settings.
   */
  const Settings = () => {
    const {
      style, variant, showLabels, fixed,
    } = useTabBarSettings();
    return <span>{[style, variant, showLabels, fixed.borderEnabled].join(' ')}</span>;
  };

  beforeEach(() => {
    mockTabBarVariant = 'fixed';
  });

  afterEach(() => {
    mockTabBarStyle = 'individual';
    mockIsAndroidOs = false;
    mockIsHydrated = true;
  });

  it.each([
    ['individual', false, 'individual fixed true true'],
    ['individual', true, 'individual fixed true true'],
    ['unknown', false, 'individual fixed true true'],
    [undefined, true, 'individual fixed true true'],
    ['system', false, 'ios floating true false'],
    ['system', true, 'android fixed true false'],
  ])('resolves the style %j with Android %j to "%s"', (style, isAndroid, expected) => {
    mockTabBarStyle = style;
    mockIsAndroidOs = isAndroid;
    render(<Settings />);

    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it.each([
    [false, 'ios floating true false', 'android', 'android fixed true false'],
    [true, 'android fixed true false', 'ios', 'ios floating true false'],
  ])('lets the preview platform win over Android %j', (isAndroid, own, platform, previewed) => {
    mockTabBarStyle = 'system';
    mockIsAndroidOs = isAndroid;
    render(<Settings />);

    const [[onMutation]] = (global as unknown as {
      mutationConstructorSpy: jest.Mock;
    }).mutationConstructorSpy.mock.calls.slice(-1);

    expect(screen.getByText(own)).toBeInTheDocument();

    act(() => {
      document.documentElement.setAttribute('data-preview-platform', platform);
      onMutation();
    });
    expect(screen.getByText(previewed)).toBeInTheDocument();

    act(() => {
      document.documentElement.removeAttribute('data-preview-platform');
      onMutation();
    });
    expect(screen.getByText(own)).toBeInTheDocument();
  });

  it('is individual until the app settings are hydrated', () => {
    mockTabBarStyle = 'system';
    mockIsHydrated = false;
    render(<Settings />);

    expect(screen.getByText('individual fixed true true')).toBeInTheDocument();
  });
});

describe('useFooterBarLayout()', () => {
  it('keeps the configured variant above a fixed tab bar', () => {
    mockTabBarVariant = 'fixed';
    const { rerender } = render(<Layout variant="fixed" />);
    expect(screen.getByText('fixed 16')).toBeInTheDocument();

    rerender(<Layout variant="floating" />);
    expect(screen.getByText('floating 16')).toBeInTheDocument();
  });

  it('makes the bar float above a floating tab bar', () => {
    mockTabBarVariant = 'floating';
    render(<Layout variant="fixed" />);

    expect(screen.getByText('floating 8')).toBeInTheDocument();
  });

  it.each([
    [false, 'fixed', 'floating 8'],
    [true, 'floating', 'fixed 16'],
  ])('follows the system standard with Android %j instead of the variant "%s"', (isAndroid, tabBarVariant, expected) => {
    mockTabBarStyle = 'system';
    mockTabBarVariant = tabBarVariant;
    mockIsAndroidOs = isAndroid;
    render(<Layout variant="fixed" />);
    mockTabBarStyle = 'individual';
    mockIsAndroidOs = false;

    expect(screen.getByText(expected)).toBeInTheDocument();
  });

  it('ignores a configured floating variant on Android, except in the wide layout', () => {
    mockTabBarStyle = 'system';
    mockIsAndroidOs = true;
    const { rerender } = render(<Layout variant="floating" />);
    const narrow = screen.queryByText('fixed 16');

    rerender(<Layout variant="fixed" isWide />);
    mockTabBarStyle = 'individual';
    mockIsAndroidOs = false;

    expect(narrow).not.toBeNull();
    expect(screen.getByText('floating 16')).toBeInTheDocument();
  });
});

/**
 * Creates a configured tab bar item.
 * @param action The action of the item.
 * @param icon The icon of the item.
 * @returns The item.
 */
const item = (action: string, icon = ''): NavigationActionSettings => ({
  action,
  icon,
  link: '',
});

/**
 * Lists the actions of items.
 * @param items The items.
 * @returns The actions.
 */
const actions = (items: readonly NavigationActionSettings[]) => items.map(({ action }) => action);

const useTestAction: NavigationActionHook = () => ({
  available: true,
  icon: '',
  label: 'test',
  onClick: jest.fn(),
});

registerNavigationAction('@shopgate/test/card', useTestAction, {
  tabBar: {
    label: 'Card',
    icon: '',
  },
});
registerNavigationAction('@shopgate/test/card2', useTestAction, {
  tabBar: {
    label: 'Card 2',
    icon: '',
  },
});
registerNavigationAction('@shopgate/test/unlabeled', useTestAction, {
  tabBar: {
    label: '',
    icon: '',
  },
});
registerNavigationAction('@shopgate/test/header', useTestAction);
registerNavigationAction('openSearch', useTestAction, {
  tabBar: {
    label: 'Search',
    icon: '',
  },
});

describe('resolveTabBarItems()', () => {
  it('uses the default items without a stored list', () => {
    expect(actions(resolveTabBarItems(undefined))).toEqual(['home', 'browse', 'cart', 'favorites', 'more']);
  });

  it('keeps the stored order and the configured icons', () => {
    const items = resolveTabBarItems([item('home'), item('cart', 'star'), item('categoryDrawer')]);

    expect(items).toEqual([item('home'), item('cart', 'star'), item('categoryDrawer')]);
  });

  it('drops none, unknown actions and actions without a tab', () => {
    const items = resolveTabBarItems([
      item('home'), item('none'), item('@shopgate/test/unknown'), item('@shopgate/test/header'), item('more'),
    ]);

    expect(actions(items)).toEqual(['home', 'more']);
  });

  it('keeps an extension action whose tab has an empty label', () => {
    expect(actions(resolveTabBarItems([item('home'), item('@shopgate/test/unlabeled')])))
      .toEqual(['home', '@shopgate/test/unlabeled']);
  });

  it('drops a core header action even when it was registered with a tab', () => {
    expect(actions(resolveTabBarItems([item('home'), item('openSearch')]))).toEqual(['home']);
  });

  it('keeps only the first item of each tab', () => {
    expect(actions(resolveTabBarItems([item('home'), item('cart', 'star'), item('cart')])))
      .toEqual(['home', 'cart']);
    expect(resolveTabBarItems([item('home'), item('cart', 'star'), item('cart')])[1]).toEqual(item('cart', 'star'));
    expect(actions(resolveTabBarItems([item('home'), item('browse'), item('categoryDrawer')])))
      .toEqual(['home', 'browse']);
    expect(actions(resolveTabBarItems([item('home'), item('@shopgate/test/card'), item('@shopgate/test/card')])))
      .toEqual(['home', '@shopgate/test/card']);
  });

  it('adds Home in front when it is missing', () => {
    expect(resolveTabBarItems([item('cart'), item('more')])).toEqual([item('home'), item('cart'), item('more')]);
    expect(actions(resolveTabBarItems([]))).toEqual(['home']);
  });

  it('keeps at most six items', () => {
    const items = resolveTabBarItems([
      item('cart'), item('browse'), item('favorites'), item('more'), item('@shopgate/test/card'), item('home'),
      item('@shopgate/test/card2'),
    ]);

    expect(actions(items)).toEqual(['cart', 'browse', 'favorites', 'more', '@shopgate/test/card', 'home']);
  });

  it('adds Home in front when the list is full without it', () => {
    const items = resolveTabBarItems([
      item('cart'), item('browse'), item('favorites'), item('more'), item('@shopgate/test/card'), item('categoryDrawer'),
    ]);

    expect(actions(items)).toEqual(['home', 'cart', 'browse', 'favorites', 'more', '@shopgate/test/card']);
  });

  it('moves a stored Home beyond the limit to the front', () => {
    const items = resolveTabBarItems([
      item('cart'), item('favorites'), item('more'), item('@shopgate/test/card'), item('@shopgate/test/card2'),
      item('categoryDrawer'), item('home', 'star'),
    ]);

    expect(items[0]).toEqual(item('home', 'star'));
    expect(actions(items)).toEqual(['home', 'cart', 'favorites', 'more', '@shopgate/test/card', '@shopgate/test/card2']);
  });

  it('renders a registered item only when it is stored', () => {
    expect(actions(resolveTabBarItems(undefined))).not.toContain('@shopgate/test/card');
    expect(actions(resolveTabBarItems([item('home'), item('@shopgate/test/card')])))
      .toEqual(['home', '@shopgate/test/card']);
  });
});

/**
 * Renders the actions of the resolved tab bar items.
 * @returns The actions.
 */
const Items = () => <span>{actions(useTabBarItems()).join(' ')}</span>;

describe('useTabBarItems()', () => {
  it('resolves the stored items of the app settings', () => {
    mockTabBarItems = undefined;
    const { rerender } = render(<Items />);
    expect(screen.getByText('home browse cart favorites more')).toBeInTheDocument();

    mockTabBarItems = [item('more'), item('none')];
    rerender(<Items />);
    expect(screen.getByText('home more')).toBeInTheDocument();
  });

  it('hands out frozen copies of the stored items', () => {
    const stored = [item('home'), item('cart', 'star')];
    mockTabBarItems = stored;
    let items: readonly NavigationActionSettings[] = [];

    /**
     * Keeps the resolved items.
     * @returns Nothing.
     */
    const Capture = () => {
      items = useTabBarItems();
      return null;
    };

    render(<Capture />);

    expect(Object.isFrozen(items)).toBe(true);
    expect(items).toEqual(stored);
    items.forEach((resolved, index) => {
      expect(Object.isFrozen(resolved)).toBe(true);
      expect(resolved).not.toBe(stored[index]);
    });
    expect(() => {
      (items[1] as NavigationActionSettings).icon = 'heart';
    }).toThrow(TypeError);
    expect(stored[1].icon).toBe('star');
  });

  it('keeps the same list while the stored items stay the same', () => {
    mockTabBarItems = [item('home'), item('cart')];
    const results: Array<readonly NavigationActionSettings[]> = [];

    /**
     * Keeps the resolved items of every render.
     * @returns Nothing.
     */
    const Capture = () => {
      results.push(useTabBarItems());
      return null;
    };

    const { rerender } = render(<Capture />);
    rerender(<Capture />);

    expect(results).toHaveLength(2);
    expect(results[1]).toBe(results[0]);
  });
});

describe('useIsShrunkByKeyboard()', () => {
  let visualViewport: EventTarget & { height: number };

  /**
   * Renders a field and whether the keyboard shrinks the visible page.
   * @returns The component.
   */
  const Page = () => (
    <>
      <input />
      <span>{useIsShrunkByKeyboard() ? 'shrunk' : 'full'}</span>
    </>
  );

  /**
   * Resizes the visible part of the page.
   * @param height The new visible height.
   */
  const resizePage = (height: number) => {
    visualViewport.height = height;
    act(() => {
      visualViewport.dispatchEvent(new Event('resize'));
    });
  };

  beforeEach(() => {
    mockIsAndroidOs = true;
    jest.spyOn(window.screen, 'height', 'get').mockReturnValue(924);
    visualViewport = Object.assign(new EventTarget(), { height: 876 });
    Object.defineProperty(window, 'visualViewport', {
      value: visualViewport,
      configurable: true,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    Reflect.deleteProperty(window, 'visualViewport');
  });

  it('is true while the keyboard of a focused field shrinks the visible page', () => {
    render(<Page />);
    act(() => screen.getByRole('textbox').focus());
    expect(screen.getByText('full')).toBeInTheDocument();

    resizePage(564);
    expect(screen.getByText('shrunk')).toBeInTheDocument();

    resizePage(876);
    expect(screen.getByText('full')).toBeInTheDocument();
  });

  it('ignores a small page without a focused field', () => {
    render(<Page />);
    resizePage(400);
    expect(screen.getByText('full')).toBeInTheDocument();
  });

  it('is false again when the keyboard closes in split screen and the field keeps the focus', () => {
    render(<Page />);
    resizePage(433);
    act(() => screen.getByRole('textbox').focus());

    resizePage(250);
    expect(screen.getByText('shrunk')).toBeInTheDocument();

    resizePage(433);
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByText('full')).toBeInTheDocument();
  });

  it('is true for a reopened keyboard after leaving split screen with a focused field', () => {
    render(<Page />);
    resizePage(433);
    act(() => screen.getByRole('textbox').focus());

    resizePage(876);
    expect(screen.getByText('full')).toBeInTheDocument();

    resizePage(564);
    expect(screen.getByText('shrunk')).toBeInTheDocument();
  });

  it('stays false when the device rotates to landscape with a focused field', () => {
    render(<Page />);
    act(() => screen.getByRole('textbox').focus());

    jest.spyOn(window.screen, 'height', 'get').mockReturnValue(411);
    resizePage(363);
    expect(screen.getByText('full')).toBeInTheDocument();
  });

  it('does nothing on iOS', () => {
    mockIsAndroidOs = false;
    render(<Page />);
    act(() => screen.getByRole('textbox').focus());
    resizePage(564);
    expect(screen.getByText('full')).toBeInTheDocument();
  });
});
