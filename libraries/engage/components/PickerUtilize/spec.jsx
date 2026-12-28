import React from 'react';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import Picker from './index';

jest.mock('@shopgate/engage/components/View');
jest.mock('@shopgate/engage/components', () => ({
  Typography: ({ children }) => children,
  get SheetList() {
    return jest.requireActual('@shopgate/engage/components/SheetList').default;
  },
  Sheet: ({ children, isOpen, onClose }) => (
    isOpen ? jest.requireActual('react').cloneElement(children, { onClose }) : null
  ),
  Picker: jest.requireActual('@shopgate/engage/components/Picker').default,
  ConnectedReactPortal: jest.requireActual('@shopgate/engage/components/ConnectedReactPortal/__mocks__').default,
}));

describe('<Picker />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should report the tapped option and close the sheet', () => {
    const onChange = jest.fn();
    render((
      <Picker
        label="Size"
        items={[
          {
            value: 's',
            label: 'Small',
          },
          {
            value: 'l',
            label: 'Large',
          },
        ]}
        onChange={onChange}
      />
    ));

    fireEvent.click(screen.getByText('Pick ...'));
    fireEvent.click(screen.getByText('Large'));
    act(() => {
      jest.runAllTimers();
    });

    expect(onChange).toHaveBeenCalledWith('l');
    expect(screen.queryByText('Small')).not.toBeInTheDocument();
    expect(screen.getByText('Large')).toBeInTheDocument();
  });
});
