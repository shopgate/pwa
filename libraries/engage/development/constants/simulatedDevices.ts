import type { SimulatedDevice } from '../types';

/**
 * The devices the development tools can simulate. The values were measured inside the app
 * in the iOS 27.2 simulator.
 */
export const SIMULATED_DEVICES: SimulatedDevice[] = [
  {
    id: 'iphone-17',
    name: 'iPhone 17',
    portrait: {
      viewport: {
        width: 402,
        height: 874,
      },
      safeArea: {
        top: 62,
        right: 0,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 62,
        insetLeft: 18,
        insetRight: 18,
        height: 44,
      },
      bottomBar: {
        insetBottom: 34,
        insetLeft: 18,
        insetRight: 18,
      },
      hasIsland: true,
      hasHomeIndicator: true,
    },
  },
  {
    id: 'duo-outer',
    name: 'iPhone Duo outer display',
    portrait: {
      viewport: {
        width: 466,
        height: 678,
      },
      safeArea: {
        top: 20,
        right: 84,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 24,
        insetLeft: 2.33,
        insetRight: 84,
        height: 48,
      },
      bottomBar: {
        insetBottom: 24,
        insetLeft: 2.33,
        insetRight: 84,
      },
      sideBar: {
        edge: 'right',
        insetTop: 174,
        insetBottom: 34,
        insetLeft: 394,
        insetRight: 24,
        width: 48,
      },
      hasColumnCamera: true,
    },
  },
  {
    id: 'duo-inner',
    name: 'iPhone Duo inner display',
    portrait: {
      viewport: {
        width: 669,
        height: 951,
      },
      safeArea: {
        top: 82,
        right: 0,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 24,
        insetLeft: 16,
        insetRight: 144,
        height: 48,
      },
      bottomBar: {
        insetBottom: 24,
        insetLeft: 16,
        insetRight: 16,
      },
    },
    landscape: {
      viewport: {
        width: 951,
        height: 669,
      },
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
        insetLeft: 879,
        insetRight: 24,
        width: 48,
      },
    },
  },
  {
    id: 'ipad-air-11',
    name: 'iPad Air 11-inch',
    portrait: {
      viewport: {
        width: 820,
        height: 1180,
      },
      safeArea: {
        top: 32,
        right: 0,
        bottom: 20,
        left: 0,
      },
      topBar: {
        insetTop: 32,
        insetLeft: 5.5,
        insetRight: 5.5,
        height: 44,
      },
      bottomBar: {
        insetBottom: 20,
        insetLeft: 5.5,
        insetRight: 5.5,
      },
      hasHomeIndicator: true,
    },
    landscape: {
      viewport: {
        width: 1180,
        height: 820,
      },
      safeArea: {
        top: 32,
        right: 0,
        bottom: 20,
        left: 0,
      },
      topBar: {
        insetTop: 32,
        insetLeft: 5.5,
        insetRight: 5.5,
        height: 44,
      },
      bottomBar: {
        insetBottom: 20,
        insetLeft: 5.5,
        insetRight: 5.5,
      },
      hasHomeIndicator: true,
    },
  },
];
