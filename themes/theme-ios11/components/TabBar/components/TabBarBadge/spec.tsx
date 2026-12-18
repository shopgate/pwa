import { render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import TabBarBadge from './index';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));
jest.mock('@shopgate/engage/components', () => ({
  Badge: jest.requireActual('@shopgate/engage/components/Badge').default,
}));

const animate = jest.fn();

/**
 * Sets whether the user touched the page since it was loaded.
 * @param hasBeenActive Whether the page was touched.
 */
const setTouched = (hasBeenActive: boolean) => {
  Object.defineProperty(navigator, 'userActivation', {
    configurable: true,
    value: { hasBeenActive },
  });
};

describe('<TabBarBadge />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    HTMLElement.prototype.animate = animate;
    setTouched(true);
  });

  afterAll(() => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    delete (navigator as { userActivation?: unknown }).userActivation;
  });

  it('should pop when the count changes', () => {
    const { rerender } = render(<TabBarBadge count={1} />);
    expect(animate).not.toHaveBeenCalled();

    rerender(<TabBarBadge count={2} />);
    expect(screen.getByText('2')).toBeVisible();
    expect(animate).toHaveBeenCalledTimes(1);
    expect(animate.mock.calls[0][0].transform[0]).toContain('scale(1)');

    rerender(<TabBarBadge count={2} className="other" />);
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('should grow from nothing with the first item', () => {
    const { rerender } = render(<TabBarBadge count={0} />);
    rerender(<TabBarBadge count={1} />);

    expect(animate.mock.calls[0][0].transform[0]).toContain('scale(0)');
  });

  it('should not pop when the last item is removed', () => {
    const { rerender, container } = render(<TabBarBadge count={1} />);
    rerender(<TabBarBadge count={0} />);

    expect(container).toBeEmptyDOMElement();
    expect(animate).not.toHaveBeenCalled();
  });

  it('should not pop while the counts load after the app start', () => {
    setTouched(false);
    const { rerender } = render(<TabBarBadge count={0} />);
    rerender(<TabBarBadge count={28} />);

    expect(animate).not.toHaveBeenCalled();
  });

  it('should not pop with reduced motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    const { rerender } = render(<TabBarBadge count={1} />);
    rerender(<TabBarBadge count={2} />);

    expect(animate).not.toHaveBeenCalled();
  });
});
