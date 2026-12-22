import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useFallOff } from './useFallOff';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

const copy = document.createElement('span');

const TestIcon = () => {
  const fallOff = useFallOff();

  return <button type="button" onClick={event => fallOff(event.currentTarget, copy)}>Remove</button>;
};

const animation: Partial<Animation> = {};
const animate = jest.fn(() => animation);

describe('useFallOff', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    copy.remove();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate as unknown as Element['animate'];
  });

  it('lets the copy fall above the page and removes it afterwards', () => {
    render(<TestIcon />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate.mock.instances).toEqual([copy]);
    expect(copy.parentElement).toBe(document.body);
    expect(copy.style.position).toBe('fixed');

    animation.onfinish?.call(animation as Animation, {} as AnimationPlaybackEvent);
    expect(copy.parentElement).toBeNull();
  });

  it('does not let the copy fall when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    render(<TestIcon />);
    fireEvent.click(screen.getByRole('button'));

    expect(animate).not.toHaveBeenCalled();
    expect(copy.parentElement).toBeNull();
  });
});
