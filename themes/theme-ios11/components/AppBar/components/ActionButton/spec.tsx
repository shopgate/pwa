import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { logger } from '@shopgate/engage/core/helpers';
import { registerNavigationAction } from '@shopgate/engage/navigation/registry';
import type { ResolvedNavigationAction } from '@shopgate/engage/navigation/types';
import ActionButton from './index';

let mockCounts: Record<string, number> = {};
let mockCartFields: Partial<ResolvedNavigationAction> = {};
let mockShowFavoritesBadge = true;
let mockShowFavoritesCounter = true;
let mockIconNames: string[] = [];

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => selector({}),
}));
jest.mock('@shopgate/engage/components', () => ({
  AppBarIOS: { Icon: jest.requireActual('@shopgate/pwa-ui-ios/AppBar/components/Icon').default },
  Badge: jest.requireActual('@shopgate/engage/components/Badge').default,
  SurroundPortals: ({ children }: { children: unknown }) => children,
}));
jest.mock('@shopgate/engage/navigation/actions', () => ({
  CORE_NAVIGATION_ACTIONS: {
    cart: () => ({
      available: true,
      icon: 'cart',
      label: 'navigation.cart',
      onClick: jest.fn(),
      badgeCount: mockCounts.cart,
      ...mockCartFields,
    }),
    favorites: () => ({
      available: true,
      icon: 'heart',
      label: 'navigation.favorites',
      onClick: jest.fn(),
      badgeCount: mockCounts.favorites,
    }),
    openSearch: () => ({
      available: true,
      icon: 'magnifier',
      label: 'search.label',
      onClick: jest.fn(),
    }),
    share: () => ({
      available: true,
      icon: 'share',
      label: '',
      onClick: jest.fn(),
    }),
    scanner: () => ({
      available: true,
      icon: 'barcodeScanner',
      label: 'scanner.label',
      onClick: jest.fn(),
    }),
  },
}));
jest.mock('@shopgate/engage/settings/selectors/shopSettings', () => ({
  getShowWishlistItemsCountBadge: () => mockShowFavoritesBadge,
}));
jest.mock('../../../TabBar/components/FavoritesIconBadge/hooks', () => ({
  useShowFavoritesCounter: () => mockShowFavoritesCounter,
}));
jest.mock('@shopgate/engage/icons/helpers', () => ({
  ...jest.requireActual('@shopgate/engage/icons/helpers'),
  resolveIcon: (name: string) => (mockIconNames.includes(name) ? {} : null),
}));
jest.mock('@shopgate/engage/icons/components/ThemeIcon', () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <svg data-icon={name} />,
}));

let mockAction: Partial<ResolvedNavigationAction> = {};

/**
 * Resolves the test extension actions.
 * @returns The resolved action.
 */
const useTestAction = (): ResolvedNavigationAction => ({
  available: true,
  icon: '',
  label: 'Card',
  onClick: jest.fn(),
  ...mockAction,
});

registerNavigationAction('@shopgate/test/card', useTestAction);
registerNavigationAction('@shopgate/test/tab-card', useTestAction, {
  tabBar: {
    label: 'Tab card',
    icon: '',
    adminLabel: { 'en-us': 'Customer card' },
  },
});
registerNavigationAction('@shopgate/test/admin-card', useTestAction, {
  tabBar: {
    label: '',
    icon: '',
    adminLabel: {
      'en-us': 'Customer card',
      'de-de': 'Kundenkarte',
    },
  },
});
registerNavigationAction('@shopgate/test/header-card', useTestAction, {
  appBar: {
    icon: 'gift',
    adminLabel: {
      'en-us': 'Rewards',
      'de-de': 'Prämien',
    },
  },
});
registerNavigationAction('@shopgate/test/both-card', useTestAction, {
  appBar: {
    label: 'Header card',
    icon: '',
  },
  tabBar: {
    label: 'Tab card',
    icon: '',
  },
});
registerNavigationAction('@shopgate/test/admin-header-card', useTestAction, {
  appBar: {
    icon: '',
    adminLabel: { 'en-us': 'Rewards' },
  },
  tabBar: {
    label: 'Loyalty tab',
    icon: '',
  },
});

/**
 * Renders the header button of an action.
 * @param action The name of the configured action.
 * @param icon The icon the merchant picked.
 * @returns The button.
 */
const renderButton = (action: string, icon = '') => {
  const settings = {
    action,
    icon,
    link: '',
  };

  render(<ActionButton settings={settings} slot="right1" />);
  return screen.getByRole('button');
};

/**
 * Renders the header button of a test extension action with the given fields.
 * @param action The fields of the resolved action.
 * @param name The name of the test extension action.
 * @returns The button.
 */
const renderExtensionButton = (
  action: Partial<ResolvedNavigationAction>,
  name = '@shopgate/test/card'
) => {
  mockAction = action;
  return renderButton(name);
};

/**
 * Finds the badge of a button.
 * @param button The button.
 * @returns The badge, or null without one.
 */
const getBadge = (button: HTMLElement) => button.querySelector('.theme__app-bar__action-badge');

describe('<ActionButton />', () => {
  beforeEach(() => {
    mockCounts = {};
    mockCartFields = {};
    mockShowFavoritesBadge = true;
    mockShowFavoritesCounter = true;
    mockIconNames = [];
  });

  describe('icon', () => {
    it('shows the icon the merchant picked', () => {
      mockIconNames = ['merchant-icon', 'magnifier'];
      const button = renderButton('openSearch', 'merchant-icon');

      expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'merchant-icon');
      expect(button).toHaveAttribute('data-test-id', 'AppBarAction-merchant-icon');
    });

    it('uses the icon of the action, also for the test id, while the merchant icon has none', () => {
      mockIconNames = ['magnifier'];
      const button = renderButton('openSearch', 'unknown');

      expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'magnifier');
      expect(button).toHaveAttribute('data-test-id', 'AppBarAction-magnifier');
    });

    it('uses the appBar icon of an extension action while the merchant picked none', () => {
      mockIconNames = ['gift', 'action-icon'];
      const button = renderExtensionButton({ icon: 'action-icon' }, '@shopgate/test/header-card');

      expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'gift');
      expect(button).toHaveAttribute('data-test-id', 'AppBarAction-gift');
    });

    it('prefers the merchant icon to the appBar icon', () => {
      mockIconNames = ['merchant-icon', 'gift'];
      mockAction = {};
      const button = renderButton('@shopgate/test/header-card', 'merchant-icon');

      expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'merchant-icon');
    });

    it('uses the icon of the extension action while the appBar icon has none', () => {
      mockIconNames = ['action-icon'];
      const button = renderExtensionButton({ icon: 'action-icon' }, '@shopgate/test/header-card');

      expect(button.querySelector('svg')).toHaveAttribute('data-icon', 'action-icon');
      expect(button).toHaveAttribute('data-test-id', 'AppBarAction-action-icon');
    });
  });

  describe('extension action', () => {
    it('shows the count and announces it with the label', () => {
      const button = renderExtensionButton({ badgeCount: 3 });

      expect(getBadge(button)).toHaveTextContent('3');
      expect(button).toHaveAttribute('aria-label', 'Card, 3');
    });

    it('is named by the label without a badge', () => {
      const button = renderExtensionButton({ badgeLabel: 'Card, nothing new' });

      expect(getBadge(button)).not.toBeInTheDocument();
      expect(button).toHaveAttribute('aria-label', 'Card');
    });

    it('prefers its label to the tab label', () => {
      expect(renderExtensionButton({}, '@shopgate/test/tab-card')).toHaveAccessibleName('Card');
    });

    it.each([
      ['empty', ''],
      ['whitespace only', '  '],
    ])('is named by the tab label while its label is %s', (_, label) => {
      expect(renderExtensionButton({ label }, '@shopgate/test/tab-card'))
        .toHaveAccessibleName('Tab card');
    });

    it('is named by the admin label of the shop language while the tab label is empty as well', () => {
      expect(renderExtensionButton({ label: '' }, '@shopgate/test/admin-card'))
        .toHaveAccessibleName('Kundenkarte');
    });

    it('is named by the appBar admin label of the shop language while its label is empty', () => {
      expect(renderExtensionButton({ label: '' }, '@shopgate/test/header-card'))
        .toHaveAccessibleName('Prämien');
    });

    it('prefers the appBar label to the tab label while its label is empty', () => {
      expect(renderExtensionButton({ label: '' }, '@shopgate/test/both-card'))
        .toHaveAccessibleName('Header card');
    });

    it('is named by the tab label while the appBar details have no text', () => {
      const warn = jest.spyOn(logger, 'warn').mockImplementation(() => undefined);
      registerNavigationAction('@shopgate/test/icon-only-card', useTestAction, {
        appBar: { icon: 'gift' },
        tabBar: {
          label: 'Loyalty tab',
          icon: '',
          adminLabel: { 'en-us': 'Loyalty' },
        },
      });
      warn.mockRestore();

      expect(renderExtensionButton({ label: '' }, '@shopgate/test/icon-only-card'))
        .toHaveAccessibleName('Loyalty tab');
    });

    it('prefers the appBar admin label to the tab label while its label is empty', () => {
      expect(renderExtensionButton({ label: '' }, '@shopgate/test/admin-header-card'))
        .toHaveAccessibleName('Rewards');
    });

    it('prefers its label to the appBar label', () => {
      expect(renderExtensionButton({}, '@shopgate/test/both-card')).toHaveAccessibleName('Card');
    });

    it('is named by the action name while its label is empty and it has no tab details', () => {
      expect(renderExtensionButton({ label: '' })).toHaveAccessibleName('@shopgate/test/card');
    });

    it('announces the badge with the fallback name', () => {
      const button = renderExtensionButton({
        label: '',
        badgeCount: 2,
      }, '@shopgate/test/tab-card');

      expect(button).toHaveAttribute('aria-label', 'Tab card, 2');
    });
  });

  describe('core actions', () => {
    it('labels the cart with the number of products', () => {
      mockCounts.cart = 120;
      const button = renderButton('cart');

      expect(getBadge(button)).toHaveTextContent('99+');
      expect(button).toHaveAttribute('aria-label', 'navigation.cart. common.products: 120.');
    });

    it('shows no cart badge while the cart is empty', () => {
      mockCounts.cart = 0;
      const button = renderButton('cart');

      expect(getBadge(button)).not.toBeInTheDocument();
      expect(button).toHaveAttribute('aria-label', 'navigation.cart');
    });

    it('keeps the empty label of a core counter action', () => {
      mockCounts.cart = 0;
      mockCartFields = { label: '' };
      const button = renderButton('cart');

      expect(button).toHaveAttribute('aria-label', '');
    });

    it('keeps the empty label of a core action without a counter', () => {
      expect(renderButton('share')).toHaveAttribute('aria-label', '');
    });

    it('keeps the empty label of a core action that an extension replaces', () => {
      registerNavigationAction('scanner', () => ({
        available: true,
        icon: '',
        label: '',
        onClick: jest.fn(),
      }), {
        tabBar: {
          label: 'Scanner tab',
          icon: '',
          adminLabel: { 'en-us': 'Scanner' },
        },
      });

      expect(renderButton('scanner')).toHaveAttribute('aria-label', '');
    });

    it('shows a dot for a cart action in dot mode', () => {
      mockCounts.cart = 3;
      mockCartFields = { badgeShowCount: false };
      const button = renderButton('cart');

      expect(getBadge(button)).toBeInTheDocument();
      expect(getBadge(button)).toBeEmptyDOMElement();
      expect(button).toHaveAttribute('aria-label', 'navigation.cart');
    });

    it('names an action without a counter by its label', () => {
      const button = renderButton('openSearch');

      expect(getBadge(button)).not.toBeInTheDocument();
      expect(button).toHaveAttribute('aria-label', 'search.label');
    });

    it('shows the favorites counter as configured for the tab bar', () => {
      mockCounts.favorites = 4;
      const button = renderButton('favorites');

      expect(getBadge(button)).toHaveTextContent('4');
      expect(button).toHaveAttribute('aria-label', 'navigation.favorites. common.products: 4.');
    });

    it('shows a dot for the favorites while the counter is switched off', () => {
      mockCounts.favorites = 4;
      mockShowFavoritesCounter = false;
      const button = renderButton('favorites');

      expect(getBadge(button)).toBeEmptyDOMElement();
      expect(button).toHaveAttribute('aria-label', 'navigation.favorites');
    });

    it('shows no favorites badge while the shop hides it', () => {
      mockCounts.favorites = 4;
      mockShowFavoritesBadge = false;
      const button = renderButton('favorites');

      expect(getBadge(button)).not.toBeInTheDocument();
      expect(button).toHaveAttribute('aria-label', 'navigation.favorites');
    });
  });
});
