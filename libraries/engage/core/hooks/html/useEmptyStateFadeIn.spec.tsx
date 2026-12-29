import { render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useEmptyStateFadeIn } from './useEmptyStateFadeIn';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

interface TestListProps {
  count: number;
  isLoading?: boolean;
}

const TestList = ({ count, isLoading = false }: TestListProps) => {
  const emptyStateRef = useEmptyStateFadeIn<HTMLDivElement>(count > 0);

  return count === 0 && !isLoading ? <div ref={emptyStateRef}>Empty</div> : null;
};

const animate = jest.fn();

describe('useEmptyStateFadeIn', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
  });

  it('fades in when the last item is removed', () => {
    const { rerender } = render(<TestList count={1} />);
    rerender(<TestList count={0} />);

    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.instances[0]).toBe(screen.getByText('Empty'));
  });

  it('fades in when the empty state shows up after loading', () => {
    const { rerender } = render(<TestList count={1} />);
    rerender(<TestList count={0} isLoading />);

    expect(animate).not.toHaveBeenCalled();

    rerender(<TestList count={0} />);

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not fade in on a page that is already empty', () => {
    const { rerender } = render(<TestList count={0} />);
    rerender(<TestList count={0} />);

    expect(animate).not.toHaveBeenCalled();
  });

  it('does not fade in again when the empty state renders again', () => {
    const { rerender } = render(<TestList count={1} />);
    rerender(<TestList count={0} />);
    rerender(<TestList count={0} />);

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('does not fade in when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    const { rerender } = render(<TestList count={1} />);
    rerender(<TestList count={0} />);

    expect(animate).not.toHaveBeenCalled();
  });
});
