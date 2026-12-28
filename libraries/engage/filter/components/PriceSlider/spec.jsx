import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { RangeSlider } from '@shopgate/engage/components';
import PriceSlider from './index';

jest.mock('@shopgate/engage/components', () => {
  // eslint-disable-next-line global-require
  const { createElement, Fragment } = require('react');

  return {
    // eslint-disable-next-line react/prop-types
    Accordion: ({ renderLabel, children }) =>
      createElement(Fragment, null, renderLabel({ open: true }), children),
    RangeSlider: jest.fn(() => null),
  };
});
jest.mock('./components/Label', () => function MockLabel({ priceMin, priceMax }) {
  return `${priceMin} to ${priceMax}`;
});
jest.mock('@shopgate/engage/filter', () => ({
  FilterItem: ({ children }) => children,
}));

describe('Filter: <PriceSlider />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show the full price range when no range is selected', () => {
    render(<PriceSlider id="foo" min={0} max={10000} />);
    expect(screen.getByText('0 to 100')).toBeInTheDocument();
  });

  it('should show the selected price range', () => {
    render(<PriceSlider id="foo" min={0} max={10000} value={[500, 5000]} />);
    expect(screen.getByText('5 to 50')).toBeInTheDocument();
  });

  it('should report the rounded price range when the slider moves', () => {
    const onChange = jest.fn();
    render(<PriceSlider id="foo" min={0} max={10000} onChange={onChange} />);

    act(() => {
      RangeSlider.mock.calls[0][0].onChange([1250.7, 4999.2]);
    });

    expect(onChange).toHaveBeenCalledWith('foo', [1250, 5000]);
    expect(screen.getByText('12 to 50')).toBeInTheDocument();
  });
});
