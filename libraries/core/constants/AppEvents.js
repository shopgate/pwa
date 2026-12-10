/**
 * @deprecated The app doesn't send this event anymore. Use `useKeyboardState` or `KeyboardConsumer`
 * instead. Only kept because released extensions import it.
 */
export const EVENT_KEYBOARD_WILL_CHANGE = 'keyboardWillChange';

export const APP_EVENT_VIEW_DID_APPEAR = 'viewDidAppear';
export const APP_EVENT_VIEW_WILL_APPEAR = 'viewWillAppear';
export const APP_EVENT_VIEW_WILL_DISAPPEAR = 'viewWillDisappear';
export const APP_EVENT_VIEW_DID_DISAPPEAR = 'viewDidDisappear';

export const APP_EVENT_APPLICATION_WILL_ENTER_FOREGROUND = 'applicationWillEnterForeground';
export const APP_EVENT_APPLICATION_DID_ENTER_BACKGROUND = 'applicationDidEnterBackground';

export const APP_EVENT_SCANNER_DID_SCAN = 'scannerDidScan';
export const APP_EVENT_SCANNER_DID_APPEAR = 'scannerDidAppear';
export const APP_EVENT_SCANNER_DID_DISAPPEAR = 'scannerDidDisappear';
