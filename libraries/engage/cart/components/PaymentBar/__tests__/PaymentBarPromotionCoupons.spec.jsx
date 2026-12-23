import { fireEvent, render, screen } from '@testing-library/react';
import { removeCartCoupon } from '../../../actions/removeWithUndo';
import PaymentBarPromotionCoupons from '../PaymentBarPromotionCoupons';

const mockDispatch = jest.fn();

jest.mock('react-redux', () => ({ useSelector: selector => selector() }));
jest.mock('@shopgate/engage/core', () => ({ i18n: { text: key => key } }));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppDispatch: () => mockDispatch,
  useIsShown: () => ({ current: false }),
}));
jest.mock('@shopgate/engage/cart', () => ({
  getPromotionCoupons: () => [{
    code: 'WINTER10',
    messages: [],
  }],
}));
jest.mock('@shopgate/engage/components', () => ({
  CrossIcon: () => null,
  CartTotalLine: Object.assign(({ children }) => children, {
    Label: ({ label }) => label,
    Amount: () => null,
    Spacer: ({ children }) => children,
  }),
}));
jest.mock('@shopgate/engage/components/v2', () => ({ ButtonBase: 'button' }));
jest.mock('../../../actions/removeWithUndo', () => ({
  removeCartCoupon: jest.fn(code => ({
    type: 'REMOVE',
    code,
  })),
}));
jest.mock('../PaymentBarPromotionCouponMessages', () => () => null);
jest.mock('../PaymentBarPromotionalText', () => () => null);

describe('<PaymentBarPromotionCoupons />', () => {
  it('should offer undo when a coupon is removed', () => {
    render(<PaymentBarPromotionCoupons />);
    fireEvent.click(screen.getByRole('button'));

    expect(removeCartCoupon).toHaveBeenCalledWith('WINTER10');
    expect(mockDispatch).toHaveBeenCalledWith({
      type: 'REMOVE',
      code: 'WINTER10',
    });
  });
});
