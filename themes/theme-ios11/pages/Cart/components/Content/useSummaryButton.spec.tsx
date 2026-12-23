import { useRef } from 'react';
import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import { useSummaryButton } from './useSummaryButton';

const scrollIntoView = jest.fn();
const mockContainer = document.createElement('div');

jest.mock('@shopgate/engage/components', () => ({
  ViewContext: jest.requireActual('react').createContext({
    contentRef: {
      get current() {
        return mockContainer;
      },
    },
  }),
}));
jest.mock('@shopgate/engage/a11y/hooks', () => ({ useReduceMotion: () => false }));

let totalBottom = 0;
let checkoutHeight = 60;

/**
 * Renders the button of the bar.
 * @param props The component props.
 * @param props.hasTotals Whether the summary shows the totals.
 * @returns The button with the elements that the hook measures.
 */
const TestBar = ({ hasTotals = true }) => {
  const cartRef = useRef(null);
  const totalsRef = useRef(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const barRef = useRef(null);
  const showSummary = useSummaryButton({
    cartRef,
    totalsRef,
    headlineRef,
    barRef,
    enabled: true,
  });

  return (
    <div ref={cartRef}>
      <h2 ref={headlineRef} tabIndex={-1}>Summary</h2>
      {hasTotals && <div ref={totalsRef} data-testid="totals" />}
      <div ref={barRef} data-testid="bar">
        <button type="button" onClick={showSummary ?? undefined}>{showSummary ? 'summary' : 'checkout'}</button>
      </div>
    </div>
  );
};

describe('useSummaryButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    checkoutHeight = 60;
    Element.prototype.scrollIntoView = scrollIntoView;
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: Element) {
      const isTotals = this.getAttribute('data-testid') === 'totals';
      const height = this.textContent === 'checkout' ? checkoutHeight : 60;
      return {
        bottom: isTotals ? totalBottom : 760,
        height,
      } as DOMRect;
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should lead to the checkout when the total is in view', () => {
    totalBottom = 650;
    render(<TestBar />);
    act(() => { jest.advanceTimersByTime(400); });

    expect(screen.getByRole('button')).toHaveTextContent('checkout');
  });

  it('should keep the checkout when an extension makes the bar higher', () => {
    totalBottom = 690;
    checkoutHeight = 110;
    render(<TestBar />);
    act(() => { jest.advanceTimersByTime(400); });
    fireEvent.scroll(mockContainer);
    act(() => { jest.advanceTimersByTime(100); });

    expect(screen.getByRole('button')).toHaveTextContent('checkout');
  });

  it('should lead to the checkout when an extension replaced the totals', () => {
    totalBottom = 900;
    render(<TestBar hasTotals={false} />);
    act(() => { jest.advanceTimersByTime(400); });

    expect(screen.getByRole('button')).toHaveTextContent('checkout');
  });

  it('should scroll to the totals first and not open the checkout with a second tap', () => {
    totalBottom = 900;
    render(<TestBar />);
    act(() => { jest.advanceTimersByTime(400); });
    fireEvent.click(screen.getByRole('button', { name: 'summary' }));

    expect(scrollIntoView).toHaveBeenCalledWith({
      block: 'center',
      behavior: 'smooth',
    });
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByTestId('totals'));
    expect(screen.getByRole('heading')).toHaveFocus();

    totalBottom = 650;
    fireEvent.scroll(mockContainer);
    act(() => { jest.advanceTimersByTime(500); });
    expect(screen.getByRole('button')).toHaveTextContent('summary');

    act(() => { jest.advanceTimersByTime(400); });
    expect(screen.getByRole('button')).toHaveTextContent('checkout');
  });
});
