import type { ReactNode } from 'react';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { applyMiddleware, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import {
  grantPermissions, requestAppPermissionStatus, showModal,
} from '@shopgate/engage/core/actions';
import { openAppSettings } from '@shopgate/engage/core/commands';
import { hasWebBridge } from '@shopgate/engage/core/helpers';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import AppSettings from './index';

const mockForegroundCallbacks = new Set<() => void>();

jest.mock('@shopgate/engage/components', () => ({
  View: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SurroundPortals: ({ portalName, children }: { portalName: string; children: ReactNode }) => (
    <div data-portal={portalName}>{children}</div>
  ),
  Switch: jest.requireActual('@shopgate/engage/components/Switch').default,
  ThemeIcon: () => null,
  Typography: ({ children }: { children: ReactNode }) => <span>{children}</span>,
}));
jest.mock('@shopgate/engage/a11y/components', () => ({ VisuallyHidden: () => null }));
jest.mock('@shopgate/engage/core/actions', () => ({
  grantPermissions: jest.fn(),
  requestAppPermissionStatus: jest.fn(),
  showModal: jest.fn(),
}));
jest.mock('@shopgate/engage/core/commands', () => ({ openAppSettings: jest.fn() }));
jest.mock('@shopgate/engage/core/helpers', () => ({
  hasWebBridge: jest.fn(),
  i18n: { text: (key: string) => key },
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppDispatch: jest.requireActual('react-redux').useDispatch,
  useAppSelector: jest.requireActual('react-redux').useSelector,
  useAppEventOnEnterForeground: (callback: () => void) => {
    mockForegroundCallbacks.add(callback);
  },
}));
jest.mock('@shopgate/engage/core/selectors', () => ({
  getIsIosApp: (state: { isIos: boolean }) => state.isIos,
}));
jest.mock('@shopgate/engage/admin-preview/helpers', () => ({
  isFrontendSettingsAdminPreviewActive: jest.fn(),
}));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({
  getShowAppSettings: (state: { showAppSettings: boolean }) => state.showAppSettings,
}));
jest.mock('Components/AppBar/presets', () => ({ BackBar: () => null }));
jest.mock('../404', () => () => <div>Not found</div>);

const mockStatus = (status: string) => {
  (requestAppPermissionStatus as unknown as jest.Mock)
    .mockReturnValue(() => Promise.resolve({ status }));
};

const renderPage = async (state = {}) => {
  const store = createStore(() => ({
    showAppSettings: true,
    isIos: true,
    ...state,
  }), applyMiddleware(thunk));

  await act(async () => {
    render(<Provider store={store}><AppSettings /></Provider>);
  });
};

const mockAnswer = (status: string, optInRequested: boolean) => {
  (grantPermissions as jest.Mock)
    .mockReturnValue(() => Promise.resolve({ status, optInRequested }));
};

const getCamera = () => screen.getByRole('switch', { name: /appSettings.camera.title/ });

const tapCamera = async () => {
  await act(async () => {
    fireEvent.click(getCamera());
  });
};

const tapPush = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('switch', { name: /appSettings.push.title/ }));
  });
};

const tapLocation = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole('switch', { name: /appSettings.location.title/ }));
  });
};

describe('<AppSettings />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockForegroundCallbacks.clear();
    jest.useFakeTimers();
    mockStatus('granted');
    jest.mocked(hasWebBridge).mockReturnValue(false);
    jest.mocked(isFrontendSettingsAdminPreviewActive).mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should show the permissions with tracking in the iOS app', async () => {
    await renderPage();

    expect(screen.getAllByRole('switch')).toHaveLength(4);
    expect(getCamera()).toBeChecked();
  });

  it('should not show tracking in the Android app', async () => {
    await renderPage({ isIos: false });

    expect(screen.getAllByRole('switch')).toHaveLength(3);
    expect(screen.queryByText('appSettings.tracking.title')).not.toBeInTheDocument();
  });

  it('should leave out permissions the device does not support', async () => {
    mockStatus('notSupported');
    await renderPage();

    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('should ask for a permission and show the answer', async () => {
    mockStatus('notDetermined');
    mockAnswer('granted', true);
    await renderPage();

    expect(getCamera()).not.toBeChecked();
    await tapCamera();

    expect(grantPermissions).toHaveBeenCalledWith(expect.objectContaining({
      permissionId: 'camera',
    }));
    expect(showModal).not.toHaveBeenCalled();
    expect(getCamera()).toBeChecked();
  });

  it('should offer the device settings for a granted permission', async () => {
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(true));
    await renderPage();
    await tapCamera();
    jest.runAllTimers();

    expect(grantPermissions).not.toHaveBeenCalled();
    expect(openAppSettings).toHaveBeenCalledTimes(1);
    expect(getCamera()).toBeChecked();
  });

  it('should offer the device settings when the app can not ask for push', async () => {
    mockStatus('notDetermined');
    mockAnswer('notDetermined', true);
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(true));
    await renderPage();
    await tapCamera();

    expect(showModal).not.toHaveBeenCalled();

    await tapPush();
    jest.runAllTimers();

    expect(openAppSettings).toHaveBeenCalledTimes(1);
  });

  it('should offer the device settings when push is denied without a question', async () => {
    mockStatus('notDetermined');
    mockAnswer('denied', true);
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(true));
    await renderPage();
    await tapPush();
    jest.runAllTimers();

    expect(openAppSettings).toHaveBeenCalledTimes(1);
  });

  it('should not offer the device settings when the user just denied push', async () => {
    mockStatus('notDetermined');
    (grantPermissions as jest.Mock).mockReturnValue(() => {
      jest.advanceTimersByTime(2000);
      return Promise.resolve({ status: 'denied', optInRequested: true });
    });
    await renderPage();
    await tapPush();

    expect(showModal).not.toHaveBeenCalled();
  });

  it('should not offer the device settings when the user just denied the camera', async () => {
    mockStatus('notDetermined');
    mockAnswer('denied', true);
    await renderPage();
    await tapCamera();

    expect(showModal).not.toHaveBeenCalled();
  });

  it('should offer the device settings once for a permission that was denied before', async () => {
    mockStatus('denied');
    mockAnswer('denied', false);
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(true));
    await renderPage();
    await tapCamera();
    jest.runAllTimers();

    expect(showModal).toHaveBeenCalledTimes(1);
    expect(showModal).toHaveBeenCalledWith(expect.objectContaining({ confirmFirst: true }));
    expect(openAppSettings).toHaveBeenCalledTimes(1);
  });

  it('should mention the Location Services of iOS when the location is denied', async () => {
    mockStatus('denied');
    mockAnswer('denied', false);
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(false));
    await renderPage();
    await tapLocation();

    expect(showModal).toHaveBeenCalledWith(expect.objectContaining({
      message: 'appSettings.changeLocationInDeviceSettings',
    }));
  });

  it('should not mention them for a granted location', async () => {
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(false));
    await renderPage();
    await tapLocation();

    expect(showModal).toHaveBeenCalledWith(expect.objectContaining({
      message: 'appSettings.changeInDeviceSettings',
    }));
  });

  it('should not mention them in the Android app', async () => {
    mockStatus('denied');
    mockAnswer('denied', false);
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(false));
    await renderPage({ isIos: false });
    await tapLocation();

    expect(showModal).toHaveBeenCalledWith(expect.objectContaining({
      message: 'appSettings.changeInDeviceSettings',
    }));
  });

  it('should stay in the app when the user cancels', async () => {
    (showModal as unknown as jest.Mock).mockReturnValue(() => Promise.resolve(false));
    await renderPage();
    await tapCamera();
    jest.runAllTimers();

    expect(openAppSettings).not.toHaveBeenCalled();
  });

  it('should show the new state after returning to the app', async () => {
    await renderPage();
    mockStatus('denied');

    await act(async () => {
      mockForegroundCallbacks.forEach(callback => callback());
    });

    expect(getCamera()).not.toBeChecked();
  });

  it('should show the not found page while the setting is off', async () => {
    await renderPage({ showAppSettings: false });

    expect(screen.getByText('Not found')).toBeInTheDocument();
  });

  it('should only be available in browsers within the admin preview', async () => {
    jest.mocked(hasWebBridge).mockReturnValue(true);
    await renderPage();

    expect(screen.getByText('Not found')).toBeInTheDocument();
  });

  it('should be available in the admin preview', async () => {
    jest.mocked(hasWebBridge).mockReturnValue(true);
    jest.mocked(isFrontendSettingsAdminPreviewActive).mockReturnValue(true);
    await renderPage();

    expect(screen.queryByText('Not found')).not.toBeInTheDocument();
  });
});
