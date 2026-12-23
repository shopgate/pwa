import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Select from './index';

const options = {
  DE: 'Germany',
  US: 'United states',
};

describe('<Select />', () => {
  it('should select the first option and report it when no value is set', () => {
    const onChange = jest.fn();
    render(<Select name="test-name" options={options} onChange={onChange} />);

    expect(screen.getByRole('combobox')).toHaveValue('DE');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('DE');
  });

  it('should show the passed value as selected', () => {
    const onChange = jest.fn();
    render(<Select name="test-name" options={options} value="US" onChange={onChange} />);

    expect(screen.getByRole('combobox')).toHaveValue('US');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('should select and report the option the user picks', () => {
    const onChange = jest.fn();
    render(<Select name="test-name" options={options} value="DE" onChange={onChange} />);

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'US' } });

    expect(screen.getByRole('combobox')).toHaveValue('US');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith('US');
  });
});
