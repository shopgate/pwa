import PipelineRequest from '@shopgate/pwa-core/classes/PipelineRequest';
import { logger } from '@shopgate/pwa-core/helpers';
import {
  SUBMIT_RESERVATION_REQUEST,
  SUBMIT_RESERVATION_SUCCESS,
  SUBMIT_RESERVATION_ERROR,
} from '../../constants';
import submitReservation from '../submitReservation';

jest.mock('../../helpers/createOrder', () => () => ({ total: 100 }));

const formValues = { firstName: 'Anna' };
const product = { id: 'shoe' };

describe('engage > locations > actions > submitReservation', () => {
  const dispatch = jest.fn();
  let pipelineDispatch;

  beforeEach(() => {
    jest.clearAllMocks();
    pipelineDispatch = jest.spyOn(PipelineRequest.prototype, 'dispatch');
    jest.spyOn(logger, 'error').mockImplementation(() => {});
  });

  it('should announce the submitted form and the order numbers of the reservation', async () => {
    pipelineDispatch.mockResolvedValueOnce({ orderNumbers: ['1001'] });

    await submitReservation(formValues, product)(dispatch);

    expect(dispatch.mock.calls).toEqual([
      [{
        type: SUBMIT_RESERVATION_REQUEST,
        order: formValues,
      }],
      [{
        type: SUBMIT_RESERVATION_SUCCESS,
        orderNumbers: ['1001'],
      }],
    ]);
  });

  it('should announce the errors of a rejected reservation', async () => {
    pipelineDispatch.mockResolvedValueOnce({ errors: ['Out of stock'] });

    await submitReservation(formValues, product)(dispatch);

    expect(dispatch).toHaveBeenCalledTimes(2);
    expect(dispatch).toHaveBeenLastCalledWith({
      type: SUBMIT_RESERVATION_ERROR,
      errors: ['Out of stock'],
    });
  });
});
