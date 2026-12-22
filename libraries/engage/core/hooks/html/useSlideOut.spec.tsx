import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useMediaQuery } from '@shopgate/engage/styles';
import { useSlideOut } from './useSlideOut';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));
jest.mock('@shopgate/engage/styles', () => ({
  useMediaQuery: jest.fn(),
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
    (useMediaQuery as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
  });

  it('moves the element off the left side of the screen', () => {
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances).toEqual([screen.getByRole('button')]);
  });

  it('moves the element by its own width on phones', () => {
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate.mock.calls[0][0][1].transform).toBe('translateX(-100%)');
  });

  it('moves a wide element no further than a tile on tablets', () => {
    (useMediaQuery as jest.Mock).mockReturnValue(true);
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate.mock.calls[0][0][1].transform).toBe('translateX(max(-100%, -240px))');
  });

  it('does not move the element when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    render(<TestRow />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).not.toHaveBeenCalled();
  });
});
