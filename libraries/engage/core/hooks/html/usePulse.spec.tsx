import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { usePulse } from './usePulse';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

const TestIcon = () => {
  const pulse = usePulse();

  return <button type="button" onClick={event => pulse(event.currentTarget)}>Select</button>;
};

const animate = jest.fn();

describe('usePulse', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
  });

  it('lets the element pulse once', () => {
    render(<TestIcon />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances).toEqual([screen.getByRole('button')]);
  });

  it('does not pulse when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    render(<TestIcon />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).not.toHaveBeenCalled();
  });
});
