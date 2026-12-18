import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { logger } from '@shopgate/engage/core/helpers';
import { UIEvents } from '@shopgate/engage/core/events';
import {
  PREVIEW_STATUS_BAR_STYLE_EVENT,
  PREVIEW_STYLING_APPLIED_EVENT,
} from '@shopgate/engage/admin-preview/constants';
import { RECEIVE_APP_SETTINGS } from '@shopgate/engage/settings/constants/appSettings';
import useColorScheme from '@shopgate/engage/styles/theme/hooks/useColorScheme';
import type { AppSettingsPayload } from '@shopgate/engage/settings/types/appSettings';
import {
  resetInitialFrontendSettings,
  setInitialFrontendSettings,
} from '../../initialization/_internal/initialFrontendSettings';
import FrontendSettingsPreviewBridge from './FrontendSettingsPreviewBridge';
import { PREVIEW_DEVICE_STYLE_TAG_ID, PREVIEW_STYLE_TAG_ID } from './helpers';
import type { SimulatedInsetTopProps } from '../../../development/components/SimulatedInsets/SimulatedInsetTop';
import type { FrontendSettingsPreviewBridgeMessage, PreviewDevicePose } from './types';

const appSettings: AppSettingsPayload = {
  navigation: {
    tabBar: {
      variant: 'fixed',
      transition: 'fade',
      showLabels: true,
      hideOnScroll: false,
      fixed: { borderEnabled: true },
      favorites: { showCounter: true },
    },
  },
  product: {
    grid: {
      columns: {
        small: 2,
        large: 4,
      },
    },
    card: { productName: { maxLines: 3 } },
    tile: { productName: { maxLines: 3 } },
    slider: {
      slidesPerView: {
        small: 2.3,
        medium: 3.3,
        large: 4.3,
      },
    },
    rating: {
      showEmptyStars: true,
    },
  },
  images: {
    quality: 75,
    fillColor: 'FFFFFF',
    fillTransparent: true,
    product: {
      ratio: {
        width: 1,
        height: 1,
      },
      showInnerShadow: false,
    },
  },
};

const mockedDispatch = jest.fn();
const mockedSetMode = jest.fn();
const mockedSendToParent = jest.fn();
const mockedLoadFontCss = jest.fn();
const mockedGetNavigationCatalog = jest.fn();

/**
 * What the bridge's font css url selector resolves to. Set per test.
 */
let mockedFontCssUrls: string[] = [];

/**
 * Holds the callback the bridge registered with useIframeMessenger, so tests can simulate an
 * incoming message without going through postMessage.
 */
let onMessage: (data: FrontendSettingsPreviewBridgeMessage) => void;

/**
 * Simulates a message arriving from the admin parent window.
 * @param data The message to deliver to the bridge.
 */
const sendMessage = (data: FrontendSettingsPreviewBridgeMessage) => {
  act(() => {
    onMessage(data);
  });
};

jest.mock('react-redux', () => ({
  useDispatch: () => mockedDispatch,
  useSelector: () => mockedFontCssUrls,
}));

jest.mock('@shopgate/engage/styles/helpers/loadFontCss', () => ({
  loadFontCss: (...args: unknown[]) => mockedLoadFontCss(...args),
}));

jest.mock('@shopgate/engage/admin-preview/hooks', () => ({
  useIframeMessenger: (callback: typeof onMessage) => {
    onMessage = callback;
    return { sendToParent: mockedSendToParent };
  },
}));

jest.mock('@shopgate/engage/styles/theme/hooks/useColorScheme', () => jest.fn());

jest.mock('@shopgate/engage/navigation/registry', () => ({
  getNavigationCatalog: () => mockedGetNavigationCatalog(),
}));

jest.mock('@shopgate/engage/development/components/SimulatedInsets/SimulatedInsetTop', () => ({
  __esModule: true,
  default: ({ pose, statusBarStyle }: SimulatedInsetTopProps) => (
    <div data-testid="status-elements">{`${pose.topBar.insetRight} ${statusBarStyle}`}</div>
  ),
}));

jest.mock('@shopgate/engage/development/components/SimulatedInsets/SimulatedInsetBottom', () => ({
  __esModule: true,
  default: () => <div data-testid="home-indicator" />,
}));

jest.mock('@shopgate/engage/core/helpers', () => ({
  logger: { warn: jest.fn() },
}));

describe('engage > admin-preview > FrontendSettingsPreviewBridge', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Resolves like the real loadFontCss, which the bridge awaits before it announces the preview.
    mockedLoadFontCss.mockResolvedValue(undefined);
    mockedFontCssUrls = [];
    (useColorScheme as jest.Mock).mockReturnValue({
      mode: 'light',
      setMode: mockedSetMode,
      modes: ['light', 'dark', 'system'],
    });
    document.getElementById(PREVIEW_STYLE_TAG_ID)?.remove();
    resetInitialFrontendSettings();
  });

  describe('font css', () => {
    it('should sync the configured font files', () => {
      mockedFontCssUrls = ['https://cdn.example/h1.css'];

      render(<FrontendSettingsPreviewBridge />);

      expect(mockedLoadFontCss).toHaveBeenCalledWith(mockedFontCssUrls);
    });

    it('should sync an empty list, so cleared files are removed', () => {
      render(<FrontendSettingsPreviewBridge />);

      expect(mockedLoadFontCss).toHaveBeenCalledWith([]);
    });
  });

  describe('setColorScheme', () => {
    it('should apply a valid color scheme', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'setColorScheme',
        payload: { colorScheme: 'dark' },
      });

      expect(mockedSetMode).toHaveBeenCalledWith('dark');
      expect(logger.warn).not.toHaveBeenCalled();
    });

    it.each([
      ['an unknown scheme', { colorScheme: 'blue' }],
      ['a missing scheme', {}],
      ['a missing payload', undefined],
    ])('should ignore and log %s', (_, payload) => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'setColorScheme',
        payload,
      } as FrontendSettingsPreviewBridgeMessage);

      expect(mockedSetMode).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalled();
    });

    it('should ignore a scheme the theme does not provide', () => {
      (useColorScheme as jest.Mock).mockReturnValue({
        mode: 'light',
        setMode: mockedSetMode,
        modes: ['light', 'system'],
      });
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'setColorScheme',
        payload: { colorScheme: 'dark' },
      });

      expect(mockedSetMode).not.toHaveBeenCalled();
      expect(logger.warn).toHaveBeenCalled();
    });
  });

  describe('setPreviewDevice', () => {
    const root = document.documentElement;
    const duoPose: PreviewDevicePose = {
      safeArea: {
        top: 20,
        right: 84,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 24,
        insetLeft: 16,
        insetRight: 84,
        height: 48,
      },
      bottomBar: {
        insetBottom: 24,
        insetLeft: 16,
        insetRight: 84,
      },
      sideBar: {
        edge: 'right',
        insetTop: 124,
        insetBottom: 34,
        insetRight: 24,
        width: 48,
      },
      hasColumnCamera: true,
    };

    /**
     * Reads the style tag of the device.
     * @returns Its content, undefined without one.
     */
    const getDeviceCss = () => document.getElementById(PREVIEW_DEVICE_STYLE_TAG_ID)?.textContent;

    it('should put the device on the html element and follow a switch back and forth', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });
      expect(root).toHaveAttribute('data-side-bar', 'right');
      expect(root).toHaveAttribute('data-preview-platform', 'ios');
      expect(getDeviceCss()).toContain('--side-bar-inset-left: calc(100vw - 72px) !important;');

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'android',
          pose: null,
        },
      });
      expect(root).not.toHaveAttribute('data-side-bar');
      expect(root).toHaveAttribute('data-preview-platform', 'android');
      expect(getDeviceCss()).toBeUndefined();

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });
      expect(root).toHaveAttribute('data-side-bar', 'right');
      expect(root).toHaveAttribute('data-preview-platform', 'ios');
      expect(getDeviceCss()).toContain('--safe-area-inset-top: 20px !important;');
    });

    it.each([
      ['unknown values', { platform: 'windows' }],
      ['a missing payload', undefined],
    ])('should remove the device for %s', (_, payload) => {
      render(<FrontendSettingsPreviewBridge />);
      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'android',
          pose: duoPose,
        },
      });

      sendMessage({
        type: 'setPreviewDevice',
        payload,
      } as FrontendSettingsPreviewBridgeMessage);

      expect(root).not.toHaveAttribute('data-side-bar');
      expect(root).not.toHaveAttribute('data-preview-platform');
      expect(getDeviceCss()).toBeUndefined();
      expect(logger.warn).not.toHaveBeenCalled();
    });

    it('should show the status elements of the pose in the style of the theme', () => {
      (useColorScheme as jest.Mock).mockReturnValue({
        mode: 'dark',
        setMode: mockedSetMode,
        modes: ['light', 'dark', 'system'],
      });
      render(<FrontendSettingsPreviewBridge />);
      expect(screen.queryByTestId('status-elements')).not.toBeInTheDocument();

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });
      expect(screen.getByTestId('status-elements')).toHaveTextContent('84 light');
      expect(screen.queryByTestId('home-indicator')).not.toBeInTheDocument();

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: {
            ...duoPose,
            hasHomeIndicator: true,
          },
        },
      });
      expect(screen.getByTestId('home-indicator')).toBeInTheDocument();

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'android',
          pose: null,
        },
      });
      expect(screen.queryByTestId('status-elements')).not.toBeInTheDocument();
    });

    it('should show the status elements in the style the app reports for their background', () => {
      render(<FrontendSettingsPreviewBridge />);
      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });
      expect(screen.getByTestId('status-elements')).toHaveTextContent('84 dark');

      act(() => {
        UIEvents.emit(PREVIEW_STATUS_BAR_STYLE_EVENT, 'light');
      });
      expect(screen.getByTestId('status-elements')).toHaveTextContent('84 light');

      act(() => {
        UIEvents.emit(PREVIEW_STATUS_BAR_STYLE_EVENT, 'none');
      });
      expect(screen.getByTestId('status-elements')).toHaveTextContent('84 none');

      act(() => {
        UIEvents.emit(PREVIEW_STATUS_BAR_STYLE_EVENT, null);
      });
      expect(screen.getByTestId('status-elements')).toHaveTextContent('84 dark');
    });

    it('should warn about a malformed pose and treat it as none', () => {
      render(<FrontendSettingsPreviewBridge />);
      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });

      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: {
            ...duoPose,
            safeArea: {
              ...duoPose.safeArea,
              top: '20px',
            },
          },
        },
      } as unknown as FrontendSettingsPreviewBridgeMessage);

      expect(logger.warn).toHaveBeenCalledTimes(1);
      expect(screen.queryByTestId('status-elements')).not.toBeInTheDocument();
      expect(getDeviceCss()).toBeUndefined();
      expect(root).not.toHaveAttribute('data-side-bar');
      expect(root).toHaveAttribute('data-preview-platform', 'ios');
    });

    it('should remove the device on unmount', () => {
      const { unmount } = render(<FrontendSettingsPreviewBridge />);
      sendMessage({
        type: 'setPreviewDevice',
        payload: {
          platform: 'ios',
          pose: duoPose,
        },
      });
      expect(screen.getByTestId('status-elements')).toBeInTheDocument();

      unmount();

      expect(screen.queryByTestId('status-elements')).not.toBeInTheDocument();
      expect(getDeviceCss()).toBeUndefined();
      expect(root).not.toHaveAttribute('data-side-bar');
      expect(root).not.toHaveAttribute('data-preview-platform');
    });
  });

  describe('receiveFrontendSettings', () => {
    it('should apply the received styling to the preview style tag', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });

      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)?.textContent)
        .toBe('.button { background-color: red; }');
    });

    it('should ask the bars to report their colors once the styling is applied', () => {
      const getStyleTagContent = () => document.getElementById(PREVIEW_STYLE_TAG_ID)?.textContent;
      const listener = jest.fn(() => getStyleTagContent());
      UIEvents.addListener(PREVIEW_STYLING_APPLIED_EVENT, listener);
      render(<FrontendSettingsPreviewBridge />);
      expect(listener).toHaveBeenCalledTimes(1);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });

      expect(listener).toHaveBeenCalledTimes(2);
      expect(listener).toHaveLastReturnedWith('.button { background-color: red; }');
      UIEvents.removeListener(PREVIEW_STYLING_APPLIED_EVENT, listener);
    });

    it('should add the received custom css after the styling', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: {
          styling: { '.button': { backgroundColor: 'red' } },
          customCss: '.button { color: blue; }',
        },
      });

      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)?.textContent)
        .toBe('.button { background-color: red; }\n.button { color: blue; }');

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });

      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)?.textContent)
        .toBe('.button { background-color: red; }');
    });

    it('should dispatch the received app settings', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { appSettings },
      });

      expect(mockedDispatch).toHaveBeenCalledWith({
        type: RECEIVE_APP_SETTINGS,
        settings: appSettings,
      });
    });

    it('should not touch the color scheme', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: {} },
      });

      expect(mockedSetMode).not.toHaveBeenCalled();
    });
  });

  it('should announce readiness and the supported preview features to the parent on mount', () => {
    render(<FrontendSettingsPreviewBridge />);

    expect(mockedSendToParent).toHaveBeenCalledWith({
      type: 'frontendSettingsPreviewReady',
      payload: { features: ['iconCatalog', 'elementPicker', 'navigationCatalog', 'devicePreview'] },
    });
  });

  describe('frontendSettingsPreviewApplied', () => {
    /**
     * How often the bridge announced that the preview is applied.
     * @returns The number of calls.
     */
    const appliedCallCount = () => mockedSendToParent.mock.calls
      .filter(([data]) => data.type === 'frontendSettingsPreviewApplied')
      .length;

    /**
     * Flushes the microtask queue, so the announcement that waits for the font css sync can run.
     */
    const flushFontCssSync = () => act(() => Promise.resolve());

    it('should keep the styling that app start already applied', () => {
      setInitialFrontendSettings({ '.button': { backgroundColor: 'red' } }, '.a { color: blue; }');

      render(<FrontendSettingsPreviewBridge />);

      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)?.textContent)
        .toBe('.button { background-color: red; }\n.a { color: blue; }');
    });

    it('should announce on mount when app start received the payload', async () => {
      setInitialFrontendSettings({ '.button': { backgroundColor: 'red' } });

      render(<FrontendSettingsPreviewBridge />);
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(1);
    });

    it('should announce once the first payload arrived', async () => {
      render(<FrontendSettingsPreviewBridge />);

      expect(appliedCallCount()).toBe(0);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(1);
    });

    it('should announce for a payload that only carries app settings', async () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { appSettings },
      });
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(1);
    });

    it('should announce only once, so live edits do not flicker the admin overlay', async () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });
      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'blue' } } },
      });
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(1);
    });

    it('should not announce before the font css finished loading', async () => {
      // App start times out without a payload, and the first message brings a font file. Announcing
      // before it loaded would expose the fallback font repaint the admin overlay exists to hide.
      let resolveFontCss!: () => void;
      mockedLoadFontCss.mockReturnValueOnce(new Promise<void>((resolve) => {
        resolveFontCss = resolve;
      }));

      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'receiveFrontendSettings',
        payload: { styling: { '.button': { backgroundColor: 'red' } } },
      });
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(0);

      await act(async () => {
        resolveFontCss();
      });

      expect(appliedCallCount()).toBe(1);
    });

    it('should not announce while no payload arrived', async () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({
        type: 'setColorScheme',
        payload: { colorScheme: 'dark' },
      });
      await flushFontCssSync();

      expect(appliedCallCount()).toBe(0);
    });
  });

  describe('requestIconCatalog', () => {
    it('should answer with the icons a merchant can replace', () => {
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({ type: 'requestIconCatalog' });

      expect(mockedSendToParent).toHaveBeenCalledWith({
        type: 'iconCatalog',
        payload: {
          version: 1,
          icons: expect.arrayContaining([
            expect.objectContaining({
              name: 'cart',
              source: 'core',
              default: expect.stringMatching(/^<svg viewBox="0 0 24 24">/),
            }),
          ]),
        },
      });
    });
  });

  describe('requestNavigationCatalog', () => {
    it('should answer with the navigation catalog', () => {
      const catalog = {
        tabBar: {
          defaultItems: [{
            action: 'home',
            icon: '',
            link: '',
          }],
          extensionItems: [{
            action: '@shopgate/customer-card/card',
            label: 'Card',
            icon: '',
          }],
        },
        appBar: {
          extensionItems: [{
            action: '@shopgate/loyalty/rewards',
            label: 'Rewards',
            icon: 'gift',
            adminLabel: { 'en-us': 'Rewards' },
          }],
        },
      };
      mockedGetNavigationCatalog.mockReturnValue(catalog);
      render(<FrontendSettingsPreviewBridge />);

      sendMessage({ type: 'requestNavigationCatalog' });

      expect(mockedSendToParent).toHaveBeenCalledWith({
        type: 'navigationCatalog',
        payload: catalog,
      });
    });
  });
});
