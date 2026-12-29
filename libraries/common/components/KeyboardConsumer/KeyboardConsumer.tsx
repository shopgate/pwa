import { useKeyboardState } from '@shopgate/engage/core/hooks/events/useKeyboardState';
import type { KeyboardState } from '@shopgate/engage/core/hooks/events/useKeyboardState';

/**
 * Props of the KeyboardConsumer component.
 */
export interface KeyboardConsumerProps {
  /**
   * Renders the content with the current keyboard state.
   */
  children: (keyboard: KeyboardState) => React.ReactNode;
}

/**
 * Passes the keyboard state to its render function. Function components can use the
 * `useKeyboardState` hook directly.
 * @returns The rendered content.
 */
const KeyboardConsumer = ({ children }: KeyboardConsumerProps) => (
  <>{children(useKeyboardState())}</>
);

export default KeyboardConsumer;
