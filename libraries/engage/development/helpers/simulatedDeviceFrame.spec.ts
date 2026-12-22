import {
  findDeviceByWindowSize,
  SIMULATED_DEVICE_FRAME_NAME,
  TURN_OFF_EVENT,
  turnOffSimulatedDeviceFrame,
} from './simulatedDeviceFrame';

describe('development / helpers / simulatedDeviceFrame', () => {
  it.each([
    [402, 874, 'iphone-17'],
    [466, 678, 'duo-outer'],
    [669, 951, 'duo-inner'],
    [951, 669, 'duo-inner'],
    [820, 1180, 'ipad-air-11'],
    [1180, 820, 'ipad-air-11'],
    [1200, 800, undefined],
  ])('should find the device for %s x %s', (width, height, expected) => {
    window.innerWidth = width;
    window.innerHeight = height;

    expect(findDeviceByWindowSize()?.id).toBe(expected);
  });

  describe('turnOffSimulatedDeviceFrame', () => {
    let frame: HTMLIFrameElement;
    const turnOffHere = jest.fn();

    beforeEach(() => {
      jest.useFakeTimers();
      turnOffHere.mockClear();
      frame = document.createElement('iframe');
      frame.name = SIMULATED_DEVICE_FRAME_NAME;
      document.body.appendChild(frame);
    });

    afterEach(() => {
      frame.remove();
      jest.useRealTimers();
    });

    it('should leave switching off to the page in the frame', () => {
      const onTurnOff = jest.fn();
      frame.contentWindow?.addEventListener(TURN_OFF_EVENT, onTurnOff);

      expect(turnOffSimulatedDeviceFrame(turnOffHere)).toBe(true);
      expect(onTurnOff).toHaveBeenCalledTimes(1);
      expect(turnOffHere).not.toHaveBeenCalled();
    });

    it('should switch off by itself when the page in the frame does not reload it', () => {
      turnOffSimulatedDeviceFrame(turnOffHere);
      jest.advanceTimersByTime(999);
      expect(turnOffHere).not.toHaveBeenCalled();

      jest.advanceTimersByTime(1);
      expect(turnOffHere).toHaveBeenCalledTimes(1);
    });

    it('should switch off by itself when the page in the frame can not be reached', () => {
      jest.spyOn(frame.contentWindow as Window, 'dispatchEvent').mockImplementation(() => {
        throw new DOMException('Blocked a frame', 'SecurityError');
      });

      turnOffSimulatedDeviceFrame(turnOffHere);
      expect(turnOffHere).toHaveBeenCalledTimes(1);
    });

    it('should report when there is no frame', () => {
      frame.remove();
      expect(turnOffSimulatedDeviceFrame(turnOffHere)).toBe(false);
      expect(turnOffHere).not.toHaveBeenCalled();
    });
  });
});
