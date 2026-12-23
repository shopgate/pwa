import React, { useContext } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { logger } from '../../core';
import { STAGE_RESERVE_FORM } from '../constants';
import { FulfillmentContext } from '../locations.context';
import FulfillmentProvider from './FulfillmentProvider';

jest.mock('./FulfillmentProvider.connector', () => Component => Component);
jest.mock('../../core/hocs/withCurrentProduct', () => ({
  withCurrentProduct: Component => Component,
}));

const formValues = { firstName: 'Anna' };

/**
 * @returns {JSX.Element}
 */
const Sheet = () => {
  const { title, orderNumbers, sendReservation } = useContext(FulfillmentContext);

  return (
    <>
      <h1>{title}</h1>
      <p>{orderNumbers}</p>
      <button type="button" onClick={() => sendReservation(formValues)}>Send</button>
    </>
  );
};

describe('<FulfillmentProvider />', () => {
  const submitReservation = jest.fn();
  const storeFormInput = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    render((
      <FulfillmentProvider
        stage={STAGE_RESERVE_FORM}
        submitReservation={submitReservation}
        storeFormInput={storeFormInput}
        selectLocation={jest.fn()}
        updateProductsInCart={jest.fn()}
      >
        <Sheet />
      </FulfillmentProvider>
    ));
  });

  it('should show the success page with the order number after a reservation', async () => {
    submitReservation.mockResolvedValueOnce({ orderNumbers: ['1001'] });
    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('locations.success_heading')).toBeInTheDocument();
    expect(screen.getByText('1001')).toBeInTheDocument();
  });

  it('should show the error page and keep the form input when the reservation is rejected', async () => {
    submitReservation.mockResolvedValueOnce({ errors: ['Out of stock'] });
    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('locations.error_heading')).toBeInTheDocument();
    expect(storeFormInput).toHaveBeenCalledWith(formValues);
  });

  it('should show the error page when the reservation request fails', async () => {
    jest.spyOn(logger, 'error').mockImplementation(() => {});
    submitReservation.mockRejectedValueOnce(new Error('Timeout'));
    fireEvent.click(screen.getByRole('button'));

    expect(await screen.findByText('locations.error_heading')).toBeInTheDocument();
  });
});
