import { SIMULATED_DEVICES } from '../constants';
import type { SimulatedDevice, SimulatedDeviceId } from '../types';
import { applySimulatedInsetStyles, removeSimulatedInsetStyles } from './simulatedInsetStyles';

/**
 * Looks up a simulated device.
 * @param id Id of a simulated device.
 * @returns The device.
 */
const getDevice = (id: SimulatedDeviceId) =>
  SIMULATED_DEVICES.find(device => device.id === id) as SimulatedDevice;

/**
 * Reads the simulated values.
 * @returns The content of the injected style tag.
 */
const getCss = () => document.getElementById('simulated-insets')?.textContent;

describe('development / helpers / simulatedInsetStyles', () => {
  afterEach(() => {
    removeSimulatedInsetStyles();
  });

  it('should write the values and the status column of the Duo outer display', () => {
    applySimulatedInsetStyles(getDevice('duo-outer').portrait);

    expect(getCss()).toContain('--safe-area-inset-right: 84px !important;');
    expect(getCss()).toContain('--top-bar-inset-left: 2.33px !important;');
    expect(getCss()).toContain('--bottom-bar-inset-bottom: 24px !important;');
    expect(getCss()).toContain('--side-bar-inset-top: 174px !important;');
    expect(document.documentElement.getAttribute('data-side-bar')).toBe('right');
  });

  it('should drop the status column when the next pose has none', () => {
    applySimulatedInsetStyles(getDevice('duo-outer').portrait);
    applySimulatedInsetStyles(getDevice('iphone-17').portrait);

    expect(document.querySelectorAll('#simulated-insets')).toHaveLength(1);
    expect(getCss()).toContain('--safe-area-inset-top: 62px !important;');
    expect(getCss()).not.toContain('--side-bar');
    expect(document.documentElement.hasAttribute('data-side-bar')).toBe(false);
  });

  it('should remove everything again', () => {
    applySimulatedInsetStyles(getDevice('duo-outer').portrait);
    removeSimulatedInsetStyles();

    expect(document.getElementById('simulated-insets')).toBeNull();
    expect(document.documentElement.hasAttribute('data-side-bar')).toBe(false);
  });
});
