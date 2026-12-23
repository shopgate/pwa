import { PipelineRequest } from '@shopgate/pwa-core';
import addCouponsToCart from './addCouponsToCart';
import setCouponFieldError from '../action-creators/setCouponFieldError';
import errorAddCouponsToCart from '../action-creators/errorAddCouponsToCart';
import { ECART } from '../constants/PipelineErrors';

jest.mock('@shopgate/pwa-core', () => ({
  PROCESS_SEQUENTIAL: 'sequential',
  PipelineRequest: jest.fn(),
}));
jest.mock('@shopgate/engage/core', () => ({
  errorBehavior: {
    dispatchAction: jest.fn(),
    toast: jest.fn(),
  },
}));

const couponError = {
  code: 'EINVALID',
  message: 'Not valid',
  translated: true,
};

describe('addCouponsToCart', () => {
  const dispatch = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    PipelineRequest.mockImplementation(() => {
      const request = {
        dispatch: () => Promise.reject(Object.assign(new Error(), {
          code: ECART,
          errors: [couponError],
        })),
      };
      ['setInput', 'setResponseProcessed', 'setRetries', 'setErrorBlacklist', 'setResponseBehavior']
        .forEach((method) => { request[method] = () => request; });
      return request;
    });
  });

  it('should leave an error to the modal by default', async () => {
    await addCouponsToCart(['WINTER10'])(dispatch).catch(() => {});

    expect(dispatch).not.toHaveBeenCalledWith(setCouponFieldError('Not valid'));
    expect(dispatch).toHaveBeenLastCalledWith(errorAddCouponsToCart(['WINTER10'], [
      expect.objectContaining({
        message: 'Not valid',
        handled: false,
      }),
    ]));
  });

  it('should show an error in the coupon field when it should', async () => {
    await addCouponsToCart(['WINTER10'], true, true)(dispatch).catch(() => {});

    expect(dispatch).toHaveBeenCalledWith(setCouponFieldError('Not valid'));
    expect(dispatch).toHaveBeenLastCalledWith(errorAddCouponsToCart(['WINTER10'], [
      expect.objectContaining({
        message: 'Not valid',
        handled: true,
      }),
    ]));
  });
});
