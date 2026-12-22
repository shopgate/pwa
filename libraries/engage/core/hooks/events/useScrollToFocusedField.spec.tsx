import { useRef } from 'react';
import { render, screen, act } from '@testing-library/react';
import { useScrollToFocusedField } from './useScrollToFocusedField';

const scrollIntoView = jest.fn();

const Form = ({ overlap }: { overlap: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollToFocusedField(ref, overlap);
  return (
    <>
      <div ref={ref}>
        <input aria-label="first" />
        <input aria-label="second" />
      </div>
      <input aria-label="outside" />
    </>
  );
};

const focus = (label: string) => act(() => screen.getByLabelText(label).focus());

describe('engage > core > hooks > events > useScrollToFocusedField', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
  });

  it('should not scroll while the keyboard is closed', () => {
    render(<Form overlap={0} />);
    focus('first');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('should scroll to the focused field when the keyboard opens', () => {
    const { rerender } = render(<Form overlap={0} />);
    focus('first');
    rerender(<Form overlap={336} />);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.instances[0]).toBe(screen.getByLabelText('first'));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
  });

  it('should scroll to the next field while the keyboard keeps its height', () => {
    render(<Form overlap={336} />);
    focus('first');
    focus('second');
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(scrollIntoView.mock.instances[1]).toBe(screen.getByLabelText('second'));
  });

  it('should ignore fields outside of the container', () => {
    render(<Form overlap={336} />);
    focus('outside');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('should stop scrolling when the keyboard closes', () => {
    const { rerender } = render(<Form overlap={336} />);
    rerender(<Form overlap={0} />);
    focus('first');
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
