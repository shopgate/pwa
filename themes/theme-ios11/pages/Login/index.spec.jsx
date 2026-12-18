import {
  fireEvent, render, screen, waitFor,
} from '@testing-library/react';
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

const renderLogin = (visible = true) => (
  <LoadingContext.Provider value={{ isLoading: () => false }}>
    <RouteContext.Provider value={{
      state: {},
      visible,
    }}
    >
      <Login />
    </RouteContext.Provider>
  </LoadingContext.Provider>
);

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'login.button' }));

describe('<Login />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLogin.mockRejectedValue({
      code: 'EINVALIDCREDENTIALS',
      message: 'Invalid credentials',
    });
    mockDispatch.mockResolvedValue(true);
  });

  it('should offer only OK after the first failed login', async () => {
    render(renderLogin());

    submit();

    await waitFor(() => expect(showModal).toHaveBeenCalledWith({
      type: 'MODAL_PIPELINE_ERROR',
      title: null,
      message: 'login.error',
      confirm: 'modal.ok',
      dismiss: null,
      params: {
        pipeline: 'shopgate.user.loginUser',
        code: 'EINVALIDCREDENTIALS',
        message: 'Invalid credentials',
      },
    }));
    expect(openForgotPassword).not.toHaveBeenCalled();
  });

  it('should offer Forgot password after the second failed login and open it', async () => {
    render(renderLogin());

    submit();
    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(1));
    submit();

    await waitFor(() => expect(openForgotPassword).toHaveBeenCalledTimes(1));
    expect(showModal).toHaveBeenLastCalledWith(expect.objectContaining({
      confirm: 'login.forgot_password',
      dismiss: 'modal.ok',
    }));
    expect(mockDispatch).toHaveBeenLastCalledWith('openForgotPassword');
  });

  it('should count again from the start after leaving the page', async () => {
    const { rerender } = render(renderLogin());

    submit();
    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(1));
    rerender(renderLogin(false));
    rerender(renderLogin(true));
    submit();

    await waitFor(() => expect(showModal).toHaveBeenCalledTimes(2));
    expect(showModal).toHaveBeenLastCalledWith(expect.objectContaining({
      confirm: 'modal.ok',
      dismiss: null,
    }));
  });

  it('should leave other errors to the default error handling', async () => {
    mockLogin.mockRejectedValue({ code: 'ETIMEOUT' });
    render(renderLogin());

    submit();

    await waitFor(() => expect(mockLogin).toHaveBeenCalledTimes(1));
    expect(showModal).not.toHaveBeenCalled();
  });
});
