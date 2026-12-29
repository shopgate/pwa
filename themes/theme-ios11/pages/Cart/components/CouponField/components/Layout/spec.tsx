import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import Layout from './index';

jest.mock('@shopgate/engage/core/helpers', () => ({ i18n: { text: (key: string) => key } }));
jest.mock('@shopgate/engage/components/v2', () => ({
  ButtonBase: ({ children }: { children: ReactNode }) => <button type="submit">{children}</button>,
  CircularProgress: () => <span>loading</span>,
}));
jest.mock('@shopgate/engage/components', () => ({
  TextField: () => <input />,
  Typography: 'span',
}));
jest.mock('./components/CouponSuccess', () => () => <p role="status">success</p>);

describe('<CouponField /> Layout', () => {
  it('should render the coupon input by default', () => {
    render(<Layout />);

    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.queryByText('cart.coupons_redeemable_at_checkout')).not.toBeInTheDocument();
  });

  it('should render a note instead of the coupon input when the input is hidden', () => {
    render(<Layout isInputHidden />);

    expect(screen.getByText('cart.coupons_redeemable_at_checkout')).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('should show a loading indicator instead of the button while the code is checked', () => {
    render(<Layout isLoading />);

    expect(screen.getByText('loading')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('should confirm that the coupon was added', () => {
    render(<Layout isSuccessful />);

    expect(screen.getByRole('status')).toHaveTextContent('success');
  });
});
