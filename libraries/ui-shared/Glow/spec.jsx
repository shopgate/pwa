import React from 'react';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import Glow from './index';

describe('<Glow />', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should highlight the content for a moment after a tap', () => {
    render(<Glow color="red"><p>Glowing!</p></Glow>);
    const highlight = screen.getByText('Glowing!').previousElementSibling;

    fireEvent.click(screen.getByText('Glowing!'));
    expect(highlight.style.background).toBe('red');

    act(() => { jest.advanceTimersByTime(250); });
    expect(highlight.style.background).toBe('');
  });

  it('should not highlight the content when disabled', () => {
    render(<Glow color="red" disabled><p>Glowing!</p></Glow>);

    fireEvent.click(screen.getByText('Glowing!'));

    expect(screen.getByText('Glowing!').previousElementSibling.style.background).toBe('');
  });
});
