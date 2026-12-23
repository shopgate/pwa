/* eslint-disable extra-rules/no-single-line-objects */
import { hasNewServices } from '@shopgate/engage/core/helpers';
import fetchFavorites from './fetchFavorites';
import {
  ERROR_FETCH_FAVORITES,
  RECEIVE_FAVORITES,
  REQUEST_FAVORITES,
} from '../constants';

const mockSetVersion = jest.fn().mockReturnThis();
const mockSetInput = jest.fn().mockReturnThis();
const mockDispatchRequest = jest.fn();
jest.mock('@shopgate/pwa-core/classes/PipelineRequest', () => jest.fn(() => ({
  setVersion: mockSetVersion,
  setInput: mockSetInput,
  setErrorBlacklist: jest.fn().mockReturnThis(),
  dispatch: mockDispatchRequest,
})));
jest.mock('@shopgate/engage/core/helpers', () => ({
  hasNewServices: jest.fn(),
}));
jest.mock('../../product', () => ({
  getProducts: jest.fn(),
  getProductId: jest.fn(),
  getKnownRelatives: jest.fn(),
}));
jest.mock('../../product/action-creators/receiveProducts', () => jest.fn(({ products }) => ({
  type: 'RECEIVE_PRODUCTS',
  products,
})));

/**
 * @param {Object} list The stored favorites list.
 * @returns {Function}
 */
const createGetState = (list = {}) => () => ({
  favorites: {
    products: {
      byList: { DEFAULT: list },
    },
  },
});

describe('fetchFavorites()', () => {
  let dispatch;

  beforeEach(() => {
    jest.clearAllMocks();
    dispatch = jest.fn();
    hasNewServices.mockReturnValue(true);
  });

  it('should load the requested list and store its products with their quantity and note', async () => {
    const items = [{ product: { id: 'shoe' }, quantity: 2, notes: 'Size 42' }];
    mockDispatchRequest.mockResolvedValue({ items });

    await fetchFavorites(false, 'DEFAULT')(dispatch, createGetState());

    expect(mockSetVersion).toHaveBeenCalledWith(2);
    expect(mockSetInput).toHaveBeenCalledWith({ favoritesListId: 'DEFAULT' });
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({ type: REQUEST_FAVORITES, listId: 'DEFAULT' }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'RECEIVE_PRODUCTS', products: [{ id: 'shoe' }] });
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: RECEIVE_FAVORITES,
      listId: 'DEFAULT',
      items,
    }));
  });

  it('should convert the products of the old services to favorites', async () => {
    hasNewServices.mockReturnValue(false);
    mockDispatchRequest.mockResolvedValue({ products: [{ id: 'shoe' }] });

    await fetchFavorites(false, 'DEFAULT')(dispatch, createGetState());

    expect(mockSetVersion).toHaveBeenCalledWith(1);
    expect(dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: RECEIVE_FAVORITES,
      items: [{ product: { id: 'shoe' }, note: null, quantity: 1 }],
    }));
  });

  it('should store the error when the favorites can not be loaded', async () => {
    const error = new Error('EUNKNOWN');
    mockDispatchRequest.mockRejectedValue(error);

    await fetchFavorites(false, 'DEFAULT')(dispatch, createGetState());

    expect(dispatch).toHaveBeenCalledTimes(2);
    expect(dispatch).toHaveBeenLastCalledWith({
      type: ERROR_FETCH_FAVORITES,
      error,
      listId: 'DEFAULT',
    });
  });

  it('should not load the favorites again while the stored ones are valid', async () => {
    const getState = createGetState({ expires: Date.now() + 60000, items: [] });

    await fetchFavorites(false, 'DEFAULT')(dispatch, getState);

    expect(dispatch).not.toHaveBeenCalled();
    expect(mockDispatchRequest).not.toHaveBeenCalled();
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
