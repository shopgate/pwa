import { Keychain } from '@shopgate/native-modules';
import { SUCCESS_LOGIN } from '../../core/constants';
import { LoadingProvider } from '../../core/providers';
import { getRecaptchaToken } from '../../core/helpers/recaptcha';
import biometricLogin from './biometricLogin';

jest.mock('@shopgate/native-modules', () => ({
  Keychain: {
    login: jest.fn(),
  },
}));
jest.mock('../../core/providers', () => ({
  LoadingProvider: {
    setLoading: jest.fn(),
    unsetLoading: jest.fn(),
  },
}));
jest.mock('../../core/selectors', () => ({
  getCurrentPathname: jest.fn(() => '/more'),
}));
jest.mock('../../core/helpers/recaptcha', () => ({
  getRecaptchaToken: jest.fn(),
}));

const login = Keychain.login as jest.Mock;
const getToken = getRecaptchaToken as jest.Mock;

describe('biometricLogin()', () => {
  const dispatch = jest.fn();
  const getState = () => ({ extensions: {} });
  const prompt = { title: 'Sign in' };

  beforeEach(() => {
    jest.clearAllMocks();
    getToken.mockResolvedValue('token');
  });

  it('should log in via the app with a fresh reCAPTCHA token', async () => {
    login.mockResolvedValueOnce({
      pipelineResponse: {
        success: true,
        sessionLifetimeInSeconds: 1209480,
      },
    });

    await expect(biometricLogin({ prompt })(dispatch, getState))
      .resolves.toEqual({ success: true });

    expect(getToken).toHaveBeenCalledWith('login');
    expect(login).toHaveBeenCalledWith('token', prompt);
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(dispatch).toHaveBeenCalledWith({
      type: SUCCESS_LOGIN,
      redirect: false,
      strategy: 'basic',
      sessionLifetimeInSeconds: 1209480,
      source: 'biometric',
    });
  });

  it('should log in without a token when reCAPTCHA is not available', async () => {
    getToken.mockResolvedValueOnce(undefined);
    login.mockResolvedValueOnce({ pipelineResponse: { success: true } });

    await expect(biometricLogin()(dispatch, getState)).resolves.toEqual({ success: true });
    expect(login).toHaveBeenCalledWith(undefined, undefined);
  });

  it('should not dispatch when the pipeline response is not successful', async () => {
    login.mockResolvedValueOnce({ pipelineResponse: { success: false } });

    await expect(biometricLogin()(dispatch, getState)).resolves.toEqual({
      success: false,
      reason: 'unknown',
    });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('should not dispatch when the app does not answer with a response', async () => {
    login.mockResolvedValueOnce(undefined);

    await expect(biometricLogin()(dispatch, getState)).resolves.toEqual({
      success: false,
      reason: 'unknown',
    });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('should count a user who is logged in already as logged in', async () => {
    login.mockRejectedValueOnce({
      code: 'EINVALIDCALL',
      message: 'User is already logged in',
    });

    await expect(biometricLogin()(dispatch, getState)).resolves.toEqual({ success: true });
    expect(dispatch).toHaveBeenCalledWith({
      type: SUCCESS_LOGIN,
      redirect: false,
      strategy: 'basic',
      sessionLifetimeInSeconds: undefined,
      source: 'biometric',
    });
  });

  it('should resolve with the error code of the app or the pipeline', async () => {
    login.mockRejectedValueOnce({
      code: 'EINVALIDCREDENTIALS',
      message: 'Invalid credentials',
    });

    await expect(biometricLogin()(dispatch, getState)).resolves.toEqual({
      success: false,
      code: 'EINVALIDCREDENTIALS',
      message: 'Invalid credentials',
      reason: 'invalidCredentials',
    });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('should show the loading state of the current page while the login runs', async () => {
    let finishLogin: (response: unknown) => void = () => undefined;
    login.mockReturnValueOnce(new Promise((resolve) => {
      finishLogin = resolve;
    }));

    const result = biometricLogin()(dispatch, getState);
    await new Promise((resolve) => { setTimeout(resolve); });

    expect(login).toHaveBeenCalledTimes(1);
    expect(LoadingProvider.setLoading).toHaveBeenCalledTimes(1);
    expect(LoadingProvider.setLoading).toHaveBeenCalledWith('/more');
    expect(LoadingProvider.unsetLoading).not.toHaveBeenCalled();

    finishLogin({ pipelineResponse: { success: true } });
    await result;

    expect(LoadingProvider.unsetLoading).toHaveBeenCalledWith('/more');
  });

  it('should end the loading state when the login fails', async () => {
    login.mockRejectedValueOnce({ code: 'BIOMETRIC_CANCELED' });

    await biometricLogin()(dispatch, getState);

    expect(LoadingProvider.unsetLoading).toHaveBeenCalledWith('/more');
  });
});
