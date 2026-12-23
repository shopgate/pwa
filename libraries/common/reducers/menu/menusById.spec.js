import { requestMenu, receiveMenu, errorMenu } from '../../action-creators/menu';
import reducer from './menusById';

const entries = [{
  url: '/page/imprint',
  label: 'Imprint',
}];

describe('Menus reducer', () => {
  it('should keep the entries of a menu while it is loaded again', () => {
    const previous = {
      legal: {
        entries,
        isFetching: false,
      },
    };

    expect(reducer(previous, requestMenu('legal'))).toEqual({
      legal: {
        entries,
        isFetching: true,
      },
    });
  });

  it('should store the received entries of a menu', () => {
    const previous = { legal: { isFetching: true } };

    expect(reducer(previous, receiveMenu('legal', entries))).toEqual({
      legal: {
        entries,
        isFetching: false,
      },
    });
  });

  it('should stop loading when a menu could not be fetched', () => {
    const previous = { legal: { isFetching: true } };

    expect(reducer(previous, errorMenu('legal'))).toEqual({
      legal: { isFetching: false },
    });
  });
});
