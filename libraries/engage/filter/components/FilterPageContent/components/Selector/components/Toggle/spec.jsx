import React from 'react';
import { render } from '@testing-library/react';
import Toggle from './index';

describe('<Toggle />', () => {
  it('should render without selected', () => {
    const wrapper = render(<Toggle label="somelabel" />);
    expect(wrapper.asFragment()).toMatchSnapshot();
  });

  it('should render with selected', () => {
    const wrapper = render(<Toggle label="somelabel" selected="Some, Thing, Selected" />);
    expect(wrapper.asFragment()).toMatchSnapshot();
  });
});
