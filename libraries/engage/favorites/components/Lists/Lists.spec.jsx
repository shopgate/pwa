/* eslint-disable react/prop-types */
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import { openSheet } from '@shopgate/engage/locations/providers/FulfillmentProvider';
import Lists from './Lists';

const mockAddToCart = jest.fn();
let mockRequest;

jest.mock('react-redux', () => ({
  connect: (makeMapState, mapDispatch) => Component => props => (
    <Component {...props} {...makeMapState()({}, props)} {...mapDispatch(action => action)} />
  ),
}));
jest.mock('@shopgate/engage/components', () => {
  const { createContext } = jest.requireActual('react');

  return {
    SurroundPortals: ({ children }) => children,
    ViewContext: createContext({}),
  };
});
jest.mock('@shopgate/engage/core/actions', () => ({}));
jest.mock('@shopgate/engage/core/helpers', () => ({ hasNewServices: () => true }));
jest.mock('@shopgate/engage/core/config', () => ({
  makeGetEnabledFulfillmentMethods: () => () => ['ROPIS', 'directShip'],
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/selectors', () => ({
  getFavoritesLists: () => [{
    id: 'list-1',
    name: 'List',
  }],
  isInitialLoading: () => false,
  getHasMultipleFavoritesListsSupport: () => false,
}));
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/addFavoritesList', () => jest.fn());
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/updateFavoritesList', () => jest.fn());
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/removeFavoritesList', () => jest.fn());
jest.mock('@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites', () => ({}));
jest.mock('@shopgate/pwa-common-commerce/cart/actions/addProductsToCart', () => (
  products => mockAddToCart(products)
));
jest.mock('@shopgate/engage/locations', () => ({
  FulfillmentSheet: () => null,
  MULTI_LINE_RESERVE: 'multiLineReserve',
  STAGE_SELECT_STORE: 'selectStore',
  DIRECT_SHIP: 'directShip',
}));
jest.mock('@shopgate/engage/locations/providers/FulfillmentProvider', () => ({ openSheet: jest.fn() }));
jest.mock('@shopgate/engage/locations/selectors', () => ({
  getPreferredLocation: () => null,
  getPreferredFulfillmentMethod: () => null,
  getUserSearch: () => ({}),
}));
jest.mock('@shopgate/engage/locations/actions', () => ({ fetchProductLocations: jest.fn() }));
jest.mock('./ListsModal', () => () => null);
jest.mock('./ListTabs', () => () => null);
jest.mock('../CommentDialog', () => () => null);
jest.mock('../List', () => ({ addToCart }) => (
  <button
    type="button"
    onClick={() => {
      mockRequest = addToCart({
        id: 'shirt',
        fulfillmentMethods: ['ROPIS', 'directShip'],
      }, 2);
      mockRequest.catch(() => undefined);
    }}
  >
    add
  </button>
));
jest.mock('../ItemFulfillmentMethod', () => ({ isOpen, onSelect, onClose }) => (
  <>
    {isOpen && <button type="button" onClick={() => onSelect('ROPIS')}>pickup</button>}
    <button type="button" onClick={() => onClose(null)}>chooser did close</button>
  </>
));

/**
 * Taps a button.
 * @param {string} name The name of the button.
 */
const tap = name => fireEvent.click(screen.getByRole('button', { name }));

/**
 * Chooses pickup for the product and waits until the store sheet opens.
 * @returns {Function} The callback of the store sheet.
 */
const choosePickup = () => {
  tap('add');
  tap('pickup');
  tap('chooser did close');
  act(() => {
    jest.runAllTimers();
  });

  return openSheet.mock.calls[0][0].callback;
};

describe('<FavoriteLists />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    mockAddToCart.mockResolvedValue({ messages: [] });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should add the product with the chosen store to the cart', async () => {
    render(<Lists />);
    const selectStore = choosePickup();

    expect(mockAddToCart).not.toHaveBeenCalled();
    selectStore({
      code: 'berlin',
      name: 'Berlin',
      address: {},
    }, 'shirt');

    await expect(mockRequest).resolves.toEqual({ messages: [] });
    expect(mockAddToCart).toHaveBeenCalledTimes(1);
    expect(mockAddToCart).toHaveBeenCalledWith([{
      productId: 'shirt',
      quantity: 2,
      fulfillment: {
        method: 'ROPIS',
        location: {
          code: 'berlin',
          name: 'Berlin',
        },
      },
    }]);
  });

  it('should not add the product when no store is chosen', async () => {
    render(<Lists />);
    const closeSheet = choosePickup();
    closeSheet(null);

    await expect(mockRequest).rejects.toBeUndefined();
    expect(mockAddToCart).not.toHaveBeenCalled();
  });

  it('should not add the product when no fulfillment method is chosen', async () => {
    render(<Lists />);
    tap('add');
    tap('chooser did close');

    await expect(mockRequest).rejects.toBeUndefined();
    expect(openSheet).not.toHaveBeenCalled();
    expect(mockAddToCart).not.toHaveBeenCalled();
  });
});
/* eslint-enable react/prop-types */
