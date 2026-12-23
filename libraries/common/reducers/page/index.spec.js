import { ENOTFOUND } from '@shopgate/pwa-core/constants/Pipeline';
import {
  requestPageConfig,
  receivePageConfig,
  errorPageConfig,
} from '../../action-creators/page';
import reducer from './index';

describe('Page reducer', () => {
  it('should mark a page as fetching when it is requested', () => {
    expect(reducer({}, requestPageConfig('imprint'))).toEqual({
      imprint: {
        isFetching: true,
        expires: 0,
      },
    });
  });

  it('should store the title and the widgets of a received page', () => {
    const config = {
      title: 'Imprint',
      widgets: [{ type: '@shopgate/commerce-widgets/html' }],
    };

    expect(reducer({}, receivePageConfig('imprint', config))).toEqual({
      imprint: {
        title: 'Imprint',
        widgets: [{
          id: 'imprint-0-@shopgate/commerce-widgets/html',
          type: '@shopgate/commerce-widgets/html',
        }],
        isFetching: false,
        expires: expect.any(Number),
      },
    });
  });

  it('should remove a page that does not exist', () => {
    const previous = {
      index: { isFetching: false },
      unknown: {
        isFetching: true,
        expires: 0,
      },
    };

    expect(reducer(previous, errorPageConfig('unknown', ENOTFOUND))).toEqual({
      index: { isFetching: false },
    });
  });
});
