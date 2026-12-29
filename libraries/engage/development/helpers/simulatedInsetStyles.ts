import type { SimulatedPose } from '../types';

const STYLE_ID = 'simulated-insets';
const SIDE_BAR_ATTRIBUTE = 'data-side-bar';

/**
 * Writes the CSS variables and the status column attribute the iOS app would send for a pose, and
 * hides the scrollbars.
 * @param pose The pose to simulate.
 */
export const applySimulatedInsetStyles = (pose: SimulatedPose) => {
  const {
    safeArea, topBar, bottomBar, sideBar,
  } = pose;

  const variables: Record<string, number> = {
    '--safe-area-inset-top': safeArea.top,
    '--safe-area-inset-right': safeArea.right,
    '--safe-area-inset-bottom': safeArea.bottom,
    '--safe-area-inset-left': safeArea.left,
    '--top-bar-inset-top': topBar.insetTop,
    '--top-bar-inset-left': topBar.insetLeft,
    '--top-bar-inset-right': topBar.insetRight,
    '--top-bar-height': topBar.height,
    '--bottom-bar-inset-bottom': bottomBar.insetBottom,
    '--bottom-bar-inset-left': bottomBar.insetLeft,
    '--bottom-bar-inset-right': bottomBar.insetRight,
    ...(sideBar && {
      '--side-bar-inset-top': sideBar.insetTop,
      '--side-bar-inset-bottom': sideBar.insetBottom,
      '--side-bar-inset-left': sideBar.insetLeft,
      '--side-bar-inset-right': sideBar.insetRight,
      '--side-bar-width': sideBar.width,
    }),
  };

  let style = document.getElementById(STYLE_ID);

  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }

  const declarations = Object.entries(variables)
    .map(([name, value]) => `${name}: ${value}px !important;`);

  style.textContent = `html { ${declarations.join(' ')} }
    * { scrollbar-width: none !important; }`;

  if (sideBar) {
    document.documentElement.setAttribute(SIDE_BAR_ATTRIBUTE, sideBar.edge);
  } else {
    document.documentElement.removeAttribute(SIDE_BAR_ATTRIBUTE);
  }
};

/**
 * Removes everything `applySimulatedInsetStyles` added to the document.
 */
export const removeSimulatedInsetStyles = () => {
  document.getElementById(STYLE_ID)?.remove();
  document.documentElement.removeAttribute(SIDE_BAR_ATTRIBUTE);
};
