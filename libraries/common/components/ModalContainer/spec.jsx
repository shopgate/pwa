import {
  render, screen, fireEvent, act,
} from '@testing-library/react';
import { Provider } from 'react-redux';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import modalReducer from '../../reducers/modal';
import showModal from '../../actions/modal/showModal';
import ModalContainer from './index';

/* eslint-disable react/prop-types */
const MockModal = ({ modal, onConfirm, onDismiss }) => (
  <div role="dialog">
    {modal.message}
    <button onClick={onConfirm} type="button">confirm</button>
    <button onClick={onDismiss} type="button">dismiss</button>
  </div>
);
/* eslint-enable react/prop-types */

describe('<ModalContainer />', () => {
  let modalPromise;

  beforeEach(() => {
    const store = createStore(combineReducers({ modal: modalReducer }), applyMiddleware(thunk));

    render((
      <Provider store={store}>
        <ModalContainer component={MockModal} />
      </Provider>
    ));

    act(() => {
      modalPromise = store.dispatch(showModal({ message: 'Delete the list?' }));
    });
  });

  it('should close the modal and resolve with true when the user confirms', async () => {
    expect(screen.getByRole('dialog')).toHaveTextContent('Delete the list?');

    fireEvent.click(screen.getByRole('button', { name: 'confirm' }));

    await expect(modalPromise).resolves.toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close the modal and resolve with false when the user dismisses', async () => {
    fireEvent.click(screen.getByRole('button', { name: 'dismiss' }));

    await expect(modalPromise).resolves.toBe(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
