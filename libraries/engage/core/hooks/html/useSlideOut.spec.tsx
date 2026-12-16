import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useSlideOut } from './useSlideOut';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

const TestRow = () => {
  const slideOut = useSlideOut();

  return <button type="button" onClick={event => slideOut(event.currentTarget)}>Remove</button>;
};

const animate = jest.fn();

describe('useSlideOut', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
  });

  it('moves the element off the left side of the screen', () => {
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances).toEqual([screen.getByRole('button')]);
  });

  it('does not move the element when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).not.toHaveBeenCalled();
  });
});
