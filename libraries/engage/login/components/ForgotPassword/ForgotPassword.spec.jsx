import { render, screen } from '@testing-library/react';
import { RouteContext } from '@shopgate/pwa-common/context';
import { ForgotPassword } from './index';

jest.mock('@shopgate/engage/components');
jest.mock('./ForgotPassword.connector', () => Component => Component);

const renderWithState = state => render((
  <RouteContext.Provider value={{ state }}>
    <ForgotPassword resetPassword={jest.fn()} goBack={jest.fn()} />
  </RouteContext.Provider>
));

describe('<ForgotPassword />', () => {
  it('should prefill the email address from the login page', () => {
    renderWithState({ email: 'user@example.com' });

    expect(screen.getByRole('textbox')).toHaveValue('user@example.com');
  });

  it('should start empty without an email address', () => {
    renderWithState({});

    expect(screen.getByRole('textbox')).toHaveValue('');
  });
});
