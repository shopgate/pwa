import { render, act } from '@testing-library/react';
import { Keyboard } from '@shopgate/native-modules';
import { useKeyboardState } from './useKeyboardState';
import type { KeyboardState } from './useKeyboardState';

jest.mock('@shopgate/native-modules', () => ({
  Keyboard: {
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  },
}));

const mockedAddEventListener = Keyboard.addEventListener as jest.Mock;
const mockedRemoveEventListener = Keyboard.removeEventListener as jest.Mock;

/**
 * Renders the hook and returns a getter for its latest state.
 * @returns The render result and the state getter.
 */
const renderHook = () => {
  let state: KeyboardState | undefined;
  const Consumer = () => {
    state = useKeyboardState();
    return null;
  };
  const result = render(<Consumer />);
  return {
    ...result,
    getState: () => state,
  };
};

/**
 * Fires the keyboardWillChange event.
 * @param payload The event payload.
 */
const emit = (payload: KeyboardState) => act(() => {
  mockedAddEventListener.mock.calls.forEach(([, handler]) => handler({ detail: payload }));
});

describe('engage > core > hooks > events > useKeyboardState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should start closed', () => {
    const { getState } = renderHook();
    expect(getState()).toEqual({
      open: false,
      overlap: 0,
      duration: 0,
    });
  });

  it('should follow the keyboard', () => {
    const { getState } = renderHook();
    expect(mockedAddEventListener).toHaveBeenCalledWith('keyboardWillChange', expect.any(Function));

    emit({
      open: true,
      overlap: 336,
      duration: 0.25,
    });
    expect(getState()).toEqual({
      open: true,
      overlap: 336,
      duration: 0.25,
    });

    emit({
      open: false,
      overlap: 336,
      duration: 0.25,
    });
    expect(getState()).toEqual({
      open: false,
      overlap: 0,
      duration: 0.25,
    });
  });

  describe('changes without an animation', () => {
    const opened = {
      open: true,
      overlap: 418,
      duration: 0.25,
    };

    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should skip a state that is followed by another one', () => {
      const { getState } = renderHook();
      emit(opened);

      emit({
        open: false,
        overlap: 0,
        duration: 0,
      });
      act(() => {
        jest.advanceTimersByTime(600);
      });
      expect(getState()).toEqual(opened);

      const rotated = {
        open: true,
        overlap: 332,
        duration: 0.25,
      };
      emit(rotated);
      act(() => {
        jest.advanceTimersByTime(1000);
      });
      expect(getState()).toEqual(rotated);
    });

    it('should animate to the last state after the wait', () => {
      const { getState } = renderHook();
      emit(opened);

      emit({
        open: true,
        overlap: 372,
        duration: 0,
      });
      act(() => {
        jest.advanceTimersByTime(700);
      });
      expect(getState()).toEqual({
        open: true,
        overlap: 372,
        duration: 0.25,
      });
    });
  });

  it('should stop listening on unmount', () => {
    const { unmount } = renderHook();
    const [[, handler]] = mockedAddEventListener.mock.calls;
    unmount();
    expect(mockedRemoveEventListener).toHaveBeenCalledWith('keyboardWillChange', handler);
  });
});
