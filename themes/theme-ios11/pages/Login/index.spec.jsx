import {
  fireEvent, render, screen, waitFor,
} from '@testing-library/react';
import { stack } from '@virtuous/conductor';
import { LoadingContext } from '@shopgate/pwa-common/providers/';
import { RouteContext } from '@shopgate/pwa-common/context';
import showModal from '@shopgate/pwa-common/actions/modal/showModal';
import { openForgotPassword } from './actions';
import Login from './index';

const mockLogin = jest.fn();
const mockDispatch = jest.fn();

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
}));
jest.mock('@shopgate/engage/components');
jest.mock('Components/AppBar/presets', () => ({
  CloseBar: () => null,
}));
jest.mock('./connector', () => Component => props => <Component {...props} login={mockLogin} />);
jest.mock('./components/ForgotPassword', () => () => null);
jest.mock('./actions', () => ({
  openForgotPassword: jest.fn(() => 'openForgotPassword'),
}));
jest.mock('@shopgate/pwa-common/actions/modal/showModal', () => jest.fn(options => options));

const renderLogin = () => render((
  <LoadingContext.Provider value={{ isLoading: () => false }}>
    <RouteContext.Provider value={stack.get('login')}>
      <Login />
    </RouteContext.Provider>
  </LoadingContext.Provider>
));

const enterCredentials = () => {
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'user@example.com' } });
  fireEvent.change(document.querySelector('input[name="password"]'), { target: { value: 'secret' } });
};
const failLoginWith = (error = {}, meta = {}) => {
  mockLogin.mockImplementation((credentials, redirect, errorBehavior) => errorBehavior({
    error: {
      code: 'EINVALIDCREDENTIALS',
      context: 'shopgate.user.loginUser',
      message: 'login.error',
      ...error,
      meta: {
        input: { strategy: 'basic' },
        message: 'Invalid credentials',
        ...meta,
      },
    },
  }));
};
const submit = () => fireEvent.click(screen.getByRole('button', { name: 'login.button' }));

describe('<Login />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    stack.add('login', {
      id: 'login',
      state: {},
      visible: true,
    });
    failLoginWith();
    mockDispatch.mockResolvedValue(true);
  });

  it('should offer only OK after the first failed login', async () => {
    renderLogin();

    enterCredentials();
    submit();

    await waitFor(() => expect(showModal).toHaveBeenCalledWith({
      type: 'MODAL_PIPELINE_ERROR',
      title: null,
      message: 'login.error',
      confirm: 'modal.ok',
      dismiss: null,
      params: {
        pipeline: 'shopgate.user.loginUser',
        request: { strategy: 'basic' },
        code: 'EINVALIDCREDENTIALS',
        message: 'Invalid credentials',
        translated: false,
      },
    }));
    expect(openForgotPassword).not.toHaveBeenCalled();
  });

  it('should offer Forgot password after the second failed login and open it', async () => {
    renderLogin();

    enterCredentials();
    submit();
    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(1));
    submit();

    await waitFor(() => expect(openForgotPassword).toHaveBeenCalledWith('user@example.com'));
    expect(showModal).toHaveBeenLastCalledWith(expect.objectContaining({
      confirm: 'login.forgot_password',
      dismiss: 'modal.ok',
    }));
    expect(mockDispatch).toHaveBeenLastCalledWith('openForgotPassword');
  });

  it('should count again from the start after leaving the page', async () => {
    const { unmount } = renderLogin();

    enterCredentials();
    submit();
    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(1));
    unmount();
    renderLogin();
    enterCredentials();
    submit();

    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(2));
    expect(showModal).toHaveBeenLastCalledWith(expect.objectContaining({
      confirm: 'modal.ok',
      dismiss: null,
    }));
  });

  it('should keep only the email address after returning from another page', () => {
    const { unmount } = renderLogin();

    enterCredentials();
    unmount();
    renderLogin();

    expect(screen.getByRole('textbox')).toHaveValue('user@example.com');
    expect(document.querySelector('input[name="password"]')).toHaveValue('');
  });

  it('should show the text of the shop when it is already translated', () => {
    failLoginWith({}, {
      message: 'Bitte nutzen Sie Ihre Kundennummer.',
      translated: true,
    });
    renderLogin();

    enterCredentials();
    submit();

    expect(showModal).toHaveBeenCalledWith(expect.objectContaining({
      message: 'Bitte nutzen Sie Ihre Kundennummer.',
      params: expect.objectContaining({ translated: true }),
    }));
  });

  it('should never offer Forgot password for other errors', async () => {
    failLoginWith({
      code: 'EACCOUNTBLOCKED',
      message: 'login.blocked',
    });
    renderLogin();

    enterCredentials();
    submit();
    submit();

    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(2));
    expect(showModal).toHaveBeenLastCalledWith(expect.objectContaining({
      message: 'login.blocked',
      confirm: 'modal.ok',
      dismiss: null,
    }));
  });
});
