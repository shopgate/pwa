import { act, render } from '@testing-library/react';
import { UIEvents } from '@shopgate/engage/core/events';
import { PREVIEW_STYLING_APPLIED_EVENT } from '@shopgate/engage/admin-preview/constants';
import { setSearchCoveringStatusBar } from '../../../Search/SearchOverlay/statusBar';
import { useAppBarSettings } from '../../hooks';
import DefaultBar from './index';

let mockAppBarBackground;

jest.mock('@shopgate/engage/core', () => ({
  withRoute: Component => Component,
  withApp: Component => Component,
  INDEX_PATH: '/',
  router: { update: jest.fn() },
}));
jest.mock('@shopgate/engage/core/helpers', () => ({
  i18n: { text: key => key },
}));
jest.mock('@shopgate/engage/styles', () => ({
  getCSSCustomProp: () => mockAppBarBackground,
  useColorScheme: () => ({ activeColorScheme: 'light' }),
}));
jest.mock('@shopgate/engage/components/View', () => ({
  ViewContext: jest.requireActual('react').createContext({}),
}));
jest.mock('@shopgate/pwa-common/components', () => ({
  Portal: ({ children }) => children || null,
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getPersistentSearchBarSettings: jest.fn(),
}));
jest.mock('@shopgate/engage/search/constants', () => ({
  SEARCH_PATTERN: '/search',
}));
jest.mock('react-redux', () => ({
  useSelector: () => ({}),
}));
jest.mock('../../constants', () => ({
  ACTION_BUTTONS_HIDDEN_PATTERNS: [],
  HEADLINE_HIDDEN_PATTERNS: [],
  OVERLAY_PAGE_TYPES: { '/': 'home' },
  SEARCH_BAR_PAGE_TYPES: {},
}));
jest.mock('../../hooks', () => ({
  useAppBarSettings: jest.fn(),
}));
jest.mock('../../components/ConfiguredBar', () => () => null);
jest.mock('../../components/AppBarHeadline', () => () => null);
jest.mock('../../../Search/SearchBar', () => () => null);
jest.mock('./components/Icon', () => () => null);
jest.mock('./components/ProgressBar', () => () => null);
jest.mock('./connector', () => Component => Component);

describe('AppBar / DefaultBar', () => {
  const updateStatusBar = jest.fn();

  /**
   * Renders the bar on the start page.
   * @param {Object} props Props to override.
   * @returns {Object} The render result.
   */
  const renderBar = (props = {}) => render((
    <DefaultBar
      app={{ isVisible: true }}
      route={{
        id: 'route',
        pathname: '/',
        pattern: '/',
        visible: true,
        state: {},
      }}
      setFocus={false}
      resetStatusBar={jest.fn()}
      updateStatusBar={updateStatusBar}
      {...props}
    />
  ));

  beforeEach(() => {
    jest.clearAllMocks();
    useAppBarSettings.mockReturnValue({
      variant: 'fixed',
      floating: {},
    });
    mockAppBarBackground = '#ffffff';
  });

  afterEach(() => {
    setSearchCoveringStatusBar(false);
  });

  it('should report the colors of the app bar again after the theme editor changed them', () => {
    renderBar();
    expect(updateStatusBar).toHaveBeenLastCalledWith('#ffffff', true);

    mockAppBarBackground = '#000000';
    act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

    expect(updateStatusBar).toHaveBeenLastCalledWith('#000000', true);
  });

  it('should report a transparent status bar again when the app bar overlays the page', () => {
    useAppBarSettings.mockReturnValue({
      variant: 'floating',
      floating: { home: true },
    });
    renderBar();
    updateStatusBar.mockClear();

    act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

    expect(updateStatusBar).toHaveBeenCalledWith('transparent', true);
  });

  it('should leave the status bar to the search while it covers the app bar', () => {
    useAppBarSettings.mockReturnValue({
      variant: 'floating',
      floating: { home: true },
    });
    renderBar();
    updateStatusBar.mockClear();
    setSearchCoveringStatusBar(true);

    act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

    expect(updateStatusBar).not.toHaveBeenCalled();
  });

  it('should not report the colors of an app bar that is not visible', () => {
    renderBar({
      route: {
        id: 'route',
        pathname: '/',
        pattern: '/',
        visible: false,
        state: {},
      },
    });

    act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

    expect(updateStatusBar).not.toHaveBeenCalled();
  });
});
