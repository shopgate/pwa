import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { combineReducers, createStore } from 'redux';
import { ThemeProvider, createTheme } from '@shopgate/engage/styles';
import development from '@shopgate/engage/development/reducers';
import { SIMULATED_DEVICES } from '../../constants';
import type { SimulatedPose } from '../../types';
import SimulatedInsetTop, { type SimulatedInsetTopProps } from './SimulatedInsetTop';

jest.mock('@shopgate/engage/core/helpers', () => ({
  isDev: true,
  hasSGJavaScriptBridge: () => false,
}));

const [iphone, outer, inner] = SIMULATED_DEVICES;
const theme = createTheme();

/**
 * Renders the status elements within a store.
 * @param props The props of the status elements.
 * @returns The element around the status elements.
 */
const renderTop = (props: SimulatedInsetTopProps) => {
  const { container } = render(
    <Provider store={createStore(combineReducers({ development }))}>
      <ThemeProvider theme={theme}>
        <SimulatedInsetTop {...props} />
      </ThemeProvider>
    </Provider>
  );

  return container.querySelector('[role="presentation"]') as HTMLElement;
};

describe('development / SimulatedInsetTop', () => {
  it.each<[string, SimulatedPose, boolean]>([
    ['the open iPhone Duo', inner.portrait, true],
    ['the open iPhone Duo on its side', inner.landscape as SimulatedPose, false],
    ['the closed iPhone Duo', outer.portrait, false],
    ['the iPhone', iphone.portrait, false],
  ])('should draw the glass only in the top right corner, %s', (_, pose, hasGlass) => {
    renderTop({ pose });

    expect(!!screen.queryByTestId('simulated-glass')).toBe(hasGlass);
  });

  it('should take the given style and darken the glass for light symbols', () => {
    const light = renderTop({
      pose: inner.portrait,
      statusBarStyle: 'light',
    });

    expect(light).toHaveStyle({ color: 'white' });
    expect(screen.getByTestId('simulated-glass').className).toMatch(/glassDark/);
  });

  it('should hide the glass together with the status elements', () => {
    const top = renderTop({
      pose: inner.portrait,
      statusBarStyle: 'none',
    });

    expect(top).toHaveStyle({ color: 'transparent' });
    expect(screen.queryByTestId('simulated-glass')).not.toBeInTheDocument();
  });

  it.each([
    ['let clicks through without', undefined, ''],
    ['catch clicks with', jest.fn(), 'auto'],
  ])('should %s a click handler', (_, onClick, pointerEvents) => {
    const top = renderTop({
      pose: outer.portrait,
      statusBarStyle: 'dark',
      onClick,
    });

    expect(top).toHaveStyle({ color: 'black' });
    expect(getComputedStyle(top.firstElementChild as Element).pointerEvents).toBe(pointerEvents);
  });
});
