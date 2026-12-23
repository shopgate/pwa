import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { I18n } from '@shopgate/engage/components';
import Label from './index';

jest.mock('@shopgate/engage/components');
jest.mock('@shopgate/engage/core');

beforeEach(() => {
  I18n.Text = ({ children }) => children;
  I18n.Placeholder = ({ children }) => children;
});

describe('PriceSlider: <Label />', () => {
  it('should report the price range in cents when a new minimum is entered', () => {
    const onChange = jest.fn();
    render(<Label onChange={onChange} priceMax={999} priceMin={25} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_from' }), {
      target: { value: '30' },
    });

    expect(onChange).toHaveBeenCalledWith([3000, 99900]);
  });

  it('should report the price range in cents when a new maximum is entered', () => {
    const onChange = jest.fn();
    render(<Label onChange={onChange} priceMax={999} priceMin={25} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_to' }), {
      target: { value: '500' },
    });

    expect(onChange).toHaveBeenCalledWith([2500, 50000]);
  });

  it('should keep the current minimum when its field is empty and a maximum is entered', () => {
    const onChange = jest.fn();
    render(<Label onChange={onChange} priceMax={999} priceMin={25} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_from' }), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_to' }), {
      target: { value: '500' },
    });

    expect(onChange.mock.calls).toEqual([[[2500, 50000]]]);
  });

  it('should keep the current maximum when its field is empty and a minimum is entered', () => {
    const onChange = jest.fn();
    render(<Label onChange={onChange} priceMax={999} priceMin={25} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_to' }), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_from' }), {
      target: { value: '30' },
    });

    expect(onChange.mock.calls).toEqual([[[3000, 99900]]]);
  });

  it('should not report a price range when a field is emptied', () => {
    const onChange = jest.fn();
    render(<Label onChange={onChange} priceMax={999} priceMin={25} />);

    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_from' }), {
      target: { value: '' },
    });
    fireEvent.change(screen.getByRole('spinbutton', { name: 'price.range_to' }), {
      target: { value: '' },
    });

    expect(onChange).not.toHaveBeenCalled();
  });
});
