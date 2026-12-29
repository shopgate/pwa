import errorLocations from '../../action-creators/errorLocations';
import errorProductLocations from '../../action-creators/errorProductLocations';
import receiveLocations from '../../action-creators/receiveLocations';
import receiveProductLocations from '../../action-creators/receiveProductLocations';
import requestLocations from '../../action-creators/requestLocations';
import requestProductLocations from '../../action-creators/requestProductLocations';
import storage from '../storage';

jest.mock('../../constants', () => jest.requireActual('../../constants/ActionTypes'));

const secondaryAddress = {
  city: 'Hamburg',
  isPrimary: false,
};
const primaryAddress = {
  city: 'Berlin',
  isPrimary: true,
};
const location = {
  code: 'BERLIN',
  name: 'Berlin Store',
  addresses: [secondaryAddress, primaryAddress],
};

describe('engage > locations > reducers > storage', () => {
  it('should be fetching until the stores failed to load', () => {
    const fetching = storage(undefined, requestLocations({ postalCode: '10115' }));
    expect(fetching.isFetching).toBe(true);

    const failed = storage(fetching, errorLocations({ postalCode: '10115' }, new Error('Failed')));
    expect(failed.isFetching).toBe(false);
  });

  it('should be fetching until the stores of a product failed to load', () => {
    const fetching = storage(undefined, requestProductLocations('shoe'));
    expect(fetching.isFetching).toBe(true);

    const failed = storage(fetching, errorProductLocations('shoe', 'EUNKNOWN'));
    expect(failed.isFetching).toBe(false);
  });

  it('should store the received stores for the search they belong to', () => {
    const fetching = storage(undefined, requestLocations({ postalCode: '10115' }));
    const state = storage(fetching, receiveLocations({ postalCode: '10115' }, [location]));

    expect(state.locationsByFilter).toEqual({ '{"postalCode":"10115"}': ['BERLIN'] });
    expect(state.locationsByCode.BERLIN.name).toBe('Berlin Store');
    expect(state.locationsByCode.BERLIN.address).toEqual(primaryAddress);
    expect(state.isFetching).toBe(false);
    expect(state.pending).toBe(false);
  });

  it('should store the received stores of a product with its inventory', () => {
    const fetching = storage(undefined, requestProductLocations('shoe'));
    const state = storage(fetching, receiveProductLocations('shoe', { postalCode: '10115' }, [{
      ...location,
      productInventory: { visible: 3 },
    }]));

    expect(state.locationsByFilter).toEqual({
      '{"postalCode":"10115","productCode":"shoe"}': ['BERLIN'],
    });
    expect(state.inventoriesByCodePair).toEqual({
      '{"locationCode":"BERLIN","productCode":"shoe"}': { visible: 3 },
    });
    expect(state.locationsByCode.BERLIN).not.toHaveProperty('productInventory');
    expect(state.isFetching).toBe(false);
    expect(state.pending).toBe(false);
  });
});
