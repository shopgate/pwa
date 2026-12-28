import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Selector from './index';

jest.mock('@shopgate/engage/filter', () => ({
  FilterItem: ({ children }) => children,
}));

const values = [
  {
    id: 'foo',
    label: 'fooLabel',
  },
  {
    id: 'bar',
    label: 'barLabel',
  },
];

/**
 * Renders the filter and opens its values.
 * @param {Object} props The component props.
 */
const renderOpened = (props) => {
  render(<Selector id="color" label="Color" values={values} {...props} />);
  fireEvent.click(screen.getByRole('button'));
};

describe('Filter: <Selector />', () => {
  it('should show the filter label with the selected values', () => {
    renderOpened({ selected: ['bar'] });

    expect(screen.getByRole('button')).toHaveTextContent('ColorbarLabel');
    expect(screen.getByRole('checkbox', { name: 'barLabel' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'fooLabel' })).not.toBeChecked();
  });

  it('should select the first value of a filter without a selection', () => {
    const onChange = jest.fn();
    renderOpened({ onChange });

    expect(screen.getByRole('button')).toHaveTextContent(/^Color$/);
    fireEvent.click(screen.getByRole('checkbox', { name: 'barLabel' }));

    expect(onChange).toHaveBeenCalledWith('color', ['bar']);
    expect(screen.getByRole('checkbox', { name: 'barLabel' })).toBeChecked();
  });

  it('should replace the selected value of a single select filter', () => {
    const onChange = jest.fn();
    renderOpened({
      selected: ['foo'],
      onChange,
    });

    fireEvent.click(screen.getByRole('checkbox', { name: 'barLabel' }));

    expect(onChange).toHaveBeenCalledWith('color', ['bar']);
    expect(screen.getByRole('checkbox', { name: 'fooLabel' })).not.toBeChecked();
  });

  it('should keep the selected values of a multi select filter', () => {
    const onChange = jest.fn();
    renderOpened({
      selected: ['foo'],
      onChange,
      multi: true,
    });

    fireEvent.click(screen.getByRole('checkbox', { name: 'barLabel' }));

    expect(onChange).toHaveBeenCalledWith('color', ['foo', 'bar']);
    expect(screen.getByRole('checkbox', { name: 'fooLabel' })).toBeChecked();
  });

  it('should remove a selected value when it is tapped again', () => {
    const onChange = jest.fn();
    renderOpened({
      selected: ['foo', 'bar'],
      onChange,
      multi: true,
    });

    fireEvent.click(screen.getByRole('checkbox', { name: 'fooLabel' }));

    expect(onChange).toHaveBeenCalledWith('color', ['bar']);
    expect(screen.getByRole('checkbox', { name: 'fooLabel' })).not.toBeChecked();
  });
});
