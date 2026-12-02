import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { isFrontendSettingsAdminPreviewActive } from '@shopgate/engage/admin-preview/helpers';
import PrivacySettings from './index';

jest.mock('./connector', () => Component => Component);
jest.mock('@shopgate/engage', () => ({ appConfig: {} }));
jest.mock('@shopgate/engage/core/helpers', () => ({ i18n: { text: key => key } }));
jest.mock('@shopgate/engage/admin-preview/helpers', () => ({
  isFrontendSettingsAdminPreviewActive: jest.fn(),
}));
jest.mock('@shopgate/engage/components', () => {
  /* eslint-disable react/prop-types */
  const Grid = ({ children }) => <div>{children}</div>;
  Grid.Item = ({ children }) => <div>{children}</div>;
  const I18n = {
    Text: ({ string, children }) => (
      <span>
        {string}
        {children}
      </span>
    ),
    Placeholder: ({ children }) => children,
  };
  return {
    Grid,
    I18n,
    Link: ({ children }) => children,
    ConditionalWrapper: ({ children }) => children,
    Switch: ({ onChange, checked, a11yFallbackText }) => (
      <input
        type="checkbox"
        aria-label={a11yFallbackText}
        checked={checked}
        onChange={onChange}
        readOnly={!onChange}
      />
    ),
  };
  /* eslint-enable react/prop-types */
});
jest.mock('@shopgate/engage/components/v2', () => ({
  // eslint-disable-next-line react/prop-types
  Button: ({ children, onClick }) => <button type="button" onClick={onClick}>{children}</button>,
}));

const acceptAllCookies = jest.fn();
const acceptSelectedCookies = jest.fn();

/**
 * Renders the component.
 */
const renderComponent = () => render(
  <PrivacySettings
    acceptAllCookies={acceptAllCookies}
    acceptSelectedCookies={acceptSelectedCookies}
  />
);

describe('<PrivacySettings />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('saves the cookie selection', () => {
    isFrontendSettingsAdminPreviewActive.mockReturnValue(false);
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'cookieConsentModal.buttonAcceptAll' }));
    fireEvent.click(screen.getByRole('button', { name: 'cookieConsentModal.modalButtonConfirmSelected' }));

    expect(acceptAllCookies).toHaveBeenCalledTimes(1);
    expect(acceptSelectedCookies).toHaveBeenCalledWith({
      comfortCookiesAccepted: true,
      statisticsCookiesAccepted: true,
    });
  });

  it('does not save the cookie selection in the frontend settings preview', () => {
    isFrontendSettingsAdminPreviewActive.mockReturnValue(true);
    renderComponent();

    fireEvent.click(screen.getByRole('button', { name: 'cookieConsentModal.buttonAcceptAll' }));
    fireEvent.click(screen.getByRole('button', { name: 'cookieConsentModal.modalButtonConfirmSelected' }));

    expect(acceptAllCookies).not.toHaveBeenCalled();
    expect(acceptSelectedCookies).not.toHaveBeenCalled();
    expect(screen.getByRole('checkbox', { name: /cookieSettings.statisticsTitle/ })).toBeChecked();
  });
});
