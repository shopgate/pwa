import {
  act, fireEvent, render, screen, waitFor,
} from '@testing-library/react';
import { UIEvents } from '@shopgate/engage/core/events';
import { coverStatusColumn, updateStatusBarBackground } from '@shopgate/engage/core/actions';
import { PREVIEW_STYLING_APPLIED_EVENT } from '@shopgate/engage/admin-preview/constants';
import { OPEN_SEARCH } from '@shopgate/engage/navigation';
import { isSearchCoveringStatusBar } from './statusBar';
import SearchOverlay from './index';

/**
 * The props of the mocked content.
 */
interface ContentProps {
  /**
   * Selects a search term.
   */
  onSelect: (term: string) => void;
}

const mockDispatch = jest.fn();
let mockColorScheme = 'light';

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (selector: () => unknown) => selector(),
}));
jest.mock('@shopgate/engage/core/selectors', () => ({
  getCurrentPathname: () => '/',
  getCurrentRoute: () => ({}),
}));
jest.mock('@shopgate/engage/core/contexts', () => ({
  RouteContext: jest.requireActual('react').createContext({}),
}));
jest.mock('@shopgate/engage/core/helpers', () => ({ i18n: { text: (key: string) => key } }));
jest.mock('@shopgate/engage/core/hooks', () => ({ useKeyboardState: () => ({ overlap: 0 }) }));
jest.mock('@shopgate/engage/core/actions', () => ({
  coverStatusColumn: jest.fn(),
  updateStatusBarBackground: jest.fn(),
}));
jest.mock('@shopgate/engage/styles/theme/hooks/useColorScheme', () => ({
  __esModule: true,
  default: () => ({ activeColorScheme: mockColorScheme }),
}));
jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: ({ children }: { children: unknown }) => children,
}));
jest.mock('@shopgate/engage/navigation', () => ({ OPEN_SEARCH: 'OPEN_SEARCH' }));
jest.mock('../SearchField', () => () => null);
jest.mock('./Content', () => ({ onSelect }: ContentProps) => (
  <button type="button" onClick={() => onSelect('shirt')}>shirt</button>
));
jest.mock('../hooks', () => ({
  useDebouncedValue: (value: string) => value,
  useSearchHistory: () => ({
    history: [],
    addTerm: jest.fn(),
    clearHistory: jest.fn(),
  }),
  useSearchPreview: () => ({ isLoading: false }),
  useSubmitSearch: () => ({
    submit: jest.fn(),
    submitWithFilters: jest.fn(),
  }),
}));

describe('<SearchOverlay />', () => {
  let rerender: ReturnType<typeof render>['rerender'];

  beforeEach(() => {
    jest.clearAllMocks();
    mockColorScheme = 'light';
    ({ rerender } = render(<SearchOverlay />));
    act(() => { UIEvents.emit(OPEN_SEARCH); });
  });

  it('should cover the status column while the search is open', async () => {
    expect(coverStatusColumn).toHaveBeenLastCalledWith(true);

    fireEvent.click(screen.getByText('search.cancel'));
    expect(coverStatusColumn).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('should uncover the status column when the search leaves for the results', () => {
    fireEvent.click(screen.getByText('shirt'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(coverStatusColumn).toHaveBeenLastCalledWith(false);
    expect(isSearchCoveringStatusBar()).toBe(false);
  });

  describe('status bar', () => {
    afterEach(() => {
      document.documentElement.style.removeProperty('--sg-components-appBar-background');
    });

    it('should cover the status bar of the app bar while the search is open', async () => {
      expect(isSearchCoveringStatusBar()).toBe(true);

      fireEvent.click(screen.getByText('search.cancel'));
      expect(isSearchCoveringStatusBar()).toBe(false);
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('should report the colors of its header again after the theme editor changed them', () => {
      document.documentElement.style.setProperty('--sg-components-appBar-background', '#000000');
      jest.mocked(updateStatusBarBackground).mockClear();

      act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

      expect(updateStatusBarBackground).toHaveBeenCalledTimes(1);
      expect(updateStatusBarBackground).toHaveBeenCalledWith('#000000');
    });

    it('should report the colors of its header again when the color scheme changes', () => {
      document.documentElement.style.setProperty('--sg-components-appBar-background', '#000000');
      jest.mocked(updateStatusBarBackground).mockClear();

      mockColorScheme = 'dark';
      rerender(<SearchOverlay />);

      expect(updateStatusBarBackground).toHaveBeenCalledTimes(1);
      expect(updateStatusBarBackground).toHaveBeenCalledWith('#000000');
    });

    it('should leave the status bar to the app bar while the search closes', async () => {
      fireEvent.click(screen.getByText('search.cancel'));
      jest.mocked(updateStatusBarBackground).mockClear();

      act(() => { UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT); });

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(updateStatusBarBackground).not.toHaveBeenCalled();
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });
  });
});
