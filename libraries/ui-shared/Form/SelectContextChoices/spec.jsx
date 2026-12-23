import React from 'react';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import SelectContextChoices from './index';

jest.mock('@shopgate/engage/a11y/components');
jest.mock('@shopgate/engage/components');

const options = {
  DE: 'Germany',
  US: 'United states',
};

describe('<SelectContextChoices />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should ask to choose when no option is selected', () => {
    render(<SelectContextChoices options={options} />);

    expect(screen.getByText('common.please_choose')).toBeInTheDocument();
  });

  it('should show the labels of the selected options', () => {
    render(<SelectContextChoices options={options} value={['DE', 'US']} />);

    expect(screen.getByText('Germany, United states')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should add an option that is picked in the menu', () => {
    const onChange = jest.fn();
    render(<SelectContextChoices options={options} value={['DE']} onChange={onChange} />);

    fireEvent.click(screen.getByText('Germany'));
    fireEvent.click(screen.getByRole('button', { name: 'United states' }));
    act(() => { jest.runAllTimers(); });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['DE', 'US']);
  });

  it('should remove a selected option that is picked again', () => {
    const onChange = jest.fn();
    render(<SelectContextChoices options={options} value={['DE', 'US']} onChange={onChange} />);

    fireEvent.click(screen.getByText('Germany, United states'));
    fireEvent.click(screen.getByRole('button', { name: 'Germany' }));
    act(() => { jest.runAllTimers(); });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['US']);
  });
});
