import { useEffect } from 'react';
import { act, render } from '@testing-library/react';
import { i18n } from '@shopgate/engage/core/helpers/i18n';
import { isAdminPreviewActive } from '../../helpers';
import AppTextsRemount from './AppTextsRemount';

jest.unmock('@shopgate/engage/core/helpers/i18n');

jest.mock('../../helpers', () => ({
  isAdminPreviewActive: jest.fn(() => false),
}));

const onMount = jest.fn();

/**
 * Reports every mount.
 * @returns Nothing visible.
 */
const Child = () => {
  useEffect(() => {
    onMount();
  }, []);

  return null;
};

describe('engage > admin-preview > AppTextsRemount', () => {
  beforeAll(() => {
    i18n.init({
      locales: { cart: { title: 'Cart' } },
      lang: 'en-US',
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (isAdminPreviewActive as jest.Mock).mockReturnValue(false);
  });

  it('should remount its children when new texts were applied', () => {
    render(<AppTextsRemount enabled><Child /></AppTextsRemount>);

    act(() => {
      i18n.setOverrides({ 'cart.title': 'Basket' });
    });

    expect(onMount).toHaveBeenCalledTimes(2);
  });

  it('should remount its children by default within an admin preview, e.g. the page preview', () => {
    (isAdminPreviewActive as jest.Mock).mockReturnValue(true);

    render(<AppTextsRemount><Child /></AppTextsRemount>);

    act(() => {
      i18n.setOverrides({ 'cart.title': 'Shopping bag' });
    });

    expect(onMount).toHaveBeenCalledTimes(2);
  });

  it('should keep its children outside the previews', () => {
    render(<AppTextsRemount><Child /></AppTextsRemount>);

    act(() => {
      i18n.setOverrides({ 'cart.title': 'Basket' });
    });

    expect(onMount).toHaveBeenCalledTimes(1);
  });
});
