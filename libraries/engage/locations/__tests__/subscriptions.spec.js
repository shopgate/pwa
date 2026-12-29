import { combineReducers } from 'redux';
import { createMockStore } from '@shopgate/pwa-common/store';
import setUserSearchCountryCode from '../action-creators/setUserSearchCountryCode';
import setUserSearchPostalCode from '../action-creators/setUserSearchPostalCode';
import locations from '../reducers';
import locationsSubscriber from '../subscriptions';

const mockFetchLocations = jest.fn();
const mockFetchProductLocations = jest.fn();

jest.mock('../actions', () => ({
  fetchLocations: (...args) => () => mockFetchLocations(...args),
  fetchProductLocations: (...args) => () => mockFetchProductLocations(...args),
}));

describe('engage > locations > subscriptions', () => {
  let store;

  beforeAll(() => {
    store = createMockStore(combineReducers({ locations }), [locationsSubscriber]);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch the stores of a product for a new postal code', () => {
    store.dispatch(setUserSearchPostalCode('35510', 'shoe'));

    expect(mockFetchProductLocations)
      .toHaveBeenCalledWith('shoe', expect.objectContaining({ postalCode: '35510' }));
    expect(mockFetchLocations).not.toHaveBeenCalled();
  });

  it('should fetch the stores of a product for a new country', () => {
    store.dispatch(setUserSearchCountryCode('AT', 'shoe'));

    expect(mockFetchProductLocations)
      .toHaveBeenCalledWith('shoe', expect.objectContaining({ countryCode: 'AT' }));
    expect(mockFetchLocations).not.toHaveBeenCalled();
  });

  it('should fetch all stores for a new postal code without a product', () => {
    store.dispatch(setUserSearchPostalCode('10115'));

    expect(mockFetchLocations).toHaveBeenCalledWith(expect.objectContaining({ postalCode: '10115' }));
    expect(mockFetchLocations)
      .not.toHaveBeenCalledWith(expect.objectContaining({ enableInLocationFinder: true }));
    expect(mockFetchProductLocations).not.toHaveBeenCalled();
  });

  it('should fetch the stores of the store finder for a new country', () => {
    store.dispatch(setUserSearchCountryCode('CH', null, true));

    expect(mockFetchLocations).toHaveBeenCalledWith(expect.objectContaining({
      countryCode: 'CH',
      enableInLocationFinder: true,
    }));
  });
});
