import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { combineReducers, createStore } from 'redux';
import { ThemeProvider, createTheme } from '@shopgate/engage/styles';
import { toggleInsets } from '@shopgate/engage/development/action-creators';
import development from '@shopgate/engage/development/reducers';
import {
  canUseSimulatedDeviceFrame,
  isInSimulatedDeviceFrame,
  reloadParentPage,
  TOGGLE_HIGHLIGHT_EVENT,
  TURN_OFF_EVENT,
} from '../../helpers/simulatedDeviceFrame';
import SimulatedInsets from './SimulatedInsets';

jest.mock('@shopgate/engage/core/helpers', () => ({
  isDev: true,
  hasSGJavaScriptBridge: () => false,
}));

jest.mock('../../helpers/simulatedDeviceFrame', () => ({
  ...jest.requireActual('../../helpers/simulatedDeviceFrame'),
  canUseSimulatedDeviceFrame: jest.fn(),
  isInSimulatedDeviceFrame: jest.fn(),
  reloadParentPage: jest.fn(),
}));

const LANDSCAPE = '(orientation: landscape)';

let isLandscape = false;
let notifyOrientation: () => void;

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    get matches() { return query === LANDSCAPE && isLandscape; },
    media: query,
    addEventListener: (_: string, listener: () => void) => {
      if (query === LANDSCAPE) {
        notifyOrientation = listener;
      }
    },
    removeEventListener: jest.fn(),
  }),
});

/**
 * Sets the size of the window.
 * @param width The width of the page.
 * @param height The height of the page.
 */
const setWindowSize = (width: number, height: number) => {
  window.innerWidth = width;
  window.innerHeight = height;
  fireEvent(window, new Event('resize'));
};

const theme = createTheme();

/**
 * Renders the component within a store.
 * @returns The store.
 */
const renderInsets = () => {
  const store = createStore(combineReducers({ development }));

  render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <SimulatedInsets>
          <div>content</div>
        </SimulatedInsets>
      </ThemeProvider>
    </Provider>
  );

  return store;
};

/**
 * Reads the simulated values.
 * @returns The content of the injected style tag.
 */
const getCss = () => document.getElementById('simulated-insets')?.textContent;

describe('development / components / SimulatedInsets', () => {
  beforeEach(() => {
    isLandscape = false;
    (canUseSimulatedDeviceFrame as jest.Mock).mockReturnValue(false);
    (isInSimulatedDeviceFrame as jest.Mock).mockReturnValue(false);
  });

  it('should follow the orientation on the Duo inner display and clean up when switched off', () => {
    const store = renderInsets();
    expect(getCss()).toBeUndefined();

    act(() => { store.dispatch(toggleInsets(true, 'duo-inner')); });
    expect(getCss()).toContain('--top-bar-inset-right: 144px');
    expect(document.documentElement).not.toHaveAttribute('data-side-bar');

    act(() => {
      isLandscape = true;
      notifyOrientation();
    });
    expect(getCss()).toContain('--side-bar-inset-left: 879px');
    expect(document.documentElement).toHaveAttribute('data-side-bar', 'right');

    act(() => { store.dispatch(toggleInsets(false)); });
    expect(getCss()).toBeUndefined();
    expect(document.documentElement).not.toHaveAttribute('data-side-bar');
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('should switch the safe areas with a click on the clock', () => {
    const store = renderInsets();
    act(() => { store.dispatch(toggleInsets(true)); });

    const [clock] = screen.getAllByTitle('Show or hide the safe areas');
    fireEvent.click(clock);
    expect(store.getState().development.settings.showInsetHighlight).toBe(true);
    fireEvent.click(clock);
    expect(store.getState().development.settings.showInsetHighlight).toBe(false);
  });

  it('should pick the device by the size of the frame when running inside it', () => {
    (isInSimulatedDeviceFrame as jest.Mock).mockReturnValue(true);
    setWindowSize(466, 678);
    const store = renderInsets();
    expect(getCss()).toContain('--side-bar-inset-top: 174px');

    act(() => { setWindowSize(669, 951); });
    expect(store.getState().development.settings.simulatedDeviceId).toBe('duo-inner');

    const onToggle = jest.fn();
    window.addEventListener(TOGGLE_HIGHLIGHT_EVENT, onToggle);
    fireEvent.click(screen.getAllByTitle('Show or hide the safe areas')[0]);
    window.removeEventListener(TOGGLE_HIGHLIGHT_EVENT, onToggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(store.getState().development.settings.showInsetHighlight).toBe(false);

    (reloadParentPage as jest.Mock).mockClear();
    act(() => { fireEvent(window, new Event(TURN_OFF_EVENT)); });
    expect(store.getState().development.settings.showInsets).toBe(false);
    expect(reloadParentPage).toHaveBeenCalledTimes(1);
  });

  describe('with the frame', () => {
    beforeEach(() => {
      (canUseSimulatedDeviceFrame as jest.Mock).mockReturnValue(true);
      setWindowSize(1200, 1100);
    });

    it('should show the page in a frame with the size of the device', () => {
      const store = renderInsets();
      act(() => { store.dispatch(toggleInsets(true, 'duo-outer')); });

      const frame = screen.getByTitle('Simulated device');
      expect(frame).toHaveAttribute('src', window.location.href);
      expect(frame.parentElement?.parentElement).toHaveStyle({
        width: '466px',
        height: '678px',
        transform: 'scale(1)',
      });
      expect(screen.queryByText('content')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Rotate' })).not.toBeInTheDocument();
      expect(getCss()).toBeUndefined();

      fireEvent.change(screen.getByRole('combobox', { name: 'Simulated device' }), {
        target: { value: 'duo-inner' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Rotate' }));
      expect(screen.getByTitle('Simulated device')).toBe(frame);
      expect(frame.parentElement?.parentElement).toHaveStyle({
        width: '951px',
        height: '669px',
      });

      const onTurnOff = jest.fn();
      (frame as HTMLIFrameElement).contentWindow?.addEventListener(TURN_OFF_EVENT, onTurnOff);
      jest.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: 'Turn off simulation' }));
      expect(onTurnOff).toHaveBeenCalledTimes(1);

      expect(store.getState().development.settings).toMatchObject({
        showInsets: true,
        simulatedDeviceId: 'duo-outer',
      });
      jest.useRealTimers();
    });

    it('should shrink the device when the window is too small', () => {
      const store = renderInsets();
      act(() => { store.dispatch(toggleInsets(true, 'duo-outer')); });
      expect(screen.getByText('466 × 678')).toBeInTheDocument();

      act(() => { setWindowSize(1200, 419); });
      expect(screen.getByText('466 × 678 (50 %)')).toBeInTheDocument();
    });

    it('should only allow the focus line of the controls after the tab key', () => {
      const store = renderInsets();
      act(() => { store.dispatch(toggleInsets(true, 'duo-outer')); });

      const select = screen.getByRole('combobox', { name: 'Simulated device' });
      fireEvent.keyUp(select, { key: 'Shift' });
      expect(select.parentElement).not.toHaveAttribute('data-keyboard');

      fireEvent.keyUp(select, { key: 'Tab' });
      expect(select.parentElement).toHaveAttribute('data-keyboard');

      fireEvent.pointerDown(select);
      expect(select.parentElement).not.toHaveAttribute('data-keyboard');
    });

    it('should switch the safe areas with the button and from inside the frame', () => {
      const store = renderInsets();
      act(() => { store.dispatch(toggleInsets(true)); });

      const button = screen.getByRole('button', { name: 'Safe areas' });
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      fireEvent(window, new Event(TOGGLE_HIGHLIGHT_EVENT));
      expect(button).toHaveAttribute('aria-pressed', 'false');
      expect(store.getState().development.settings.showInsetHighlight).toBe(false);
    });
  });
});
