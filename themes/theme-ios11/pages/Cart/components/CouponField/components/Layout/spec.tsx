import { render, screen } from '@testing-library/react';
import Layout from './index';

jest.mock('@shopgate/engage/core', () => ({
  i18n: { text: (key: string) => key },
  usePageSettings: () => ({ cartItemsDisplay: 'line' }),
}));
jest.mock('@shopgate/engage/components', () => ({
  TextField: () => <input />,
  Typography: 'span',
}));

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
});
