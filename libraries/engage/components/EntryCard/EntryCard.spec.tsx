import { useRef } from 'react';
import {
  act, createEvent, fireEvent, render, screen,
} from '@testing-library/react';
import EntryCard from './EntryCard';
import type { EntryCardHandle } from './EntryCard';
import EntryList from './EntryList';

let mockReduceMotion = false;

jest.mock('react-redux', () => ({ useSelector: () => ({ style: 'elevated' }) }));
jest.mock('@shopgate/engage/settings/selectors/appSettings', () => ({ getCardSettings: jest.fn() }));
jest.mock('@shopgate/engage/core/hooks', () => ({ useIsShown: () => ({ current: false }) }));
jest.mock('@shopgate/engage/a11y/hooks', () => ({ useReduceMotion: () => mockReduceMotion }));
jest.mock('../MessageBar', () => ({
  MessageBar: ({ messages }: { messages: { message: string }[] }) => (
    <div>{messages[0].message}</div>
  ),
}));
jest.mock('../Card', () => jest.requireActual('react').forwardRef((
  { children, ...props }: { children: unknown },
  ref: unknown
) => jest.requireActual('react').createElement('section', {
  ...props,
  ref,
}, children)));

const onDelete = jest.fn();

/**
 * Renders a card with a delete button and a quantity.
 * @returns The card.
 */
const TestCard = () => {
  const ref = useRef<EntryCardHandle>(null);

  return (
    <EntryCard
      ref={ref}
      image={null}
      messages={[{ message: 'Only 2 left' }]}
      onDelete={onDelete}
      deleteLabel="Delete"
      action={<button type="button" onClick={() => ref.current?.remove()}>Remove</button>}
      quantity={<span>Quantity</span>}
    >
      Name
    </EntryCard>
  );
};

/**
 * Moves a finger from an element to the left.
 * @param element The element below the finger.
 * @param distance The distance in px.
 */
const swipeLeft = (element: Element, distance: number) => {
  const steps = [
    {
      create: createEvent.pointerDown,
      clientX: 300,
    },
    {
      create: createEvent.pointerMove,
      clientX: 300 - distance,
    },
    {
      create: createEvent.pointerUp,
      clientX: 300 - distance,
    },
  ];

  steps.forEach(({ create, clientX }) => {
    const event = create(element);
    Object.defineProperties(event, {
      clientX: { value: clientX },
      clientY: { value: 0 },
      isPrimary: { value: true },
      pointerId: { value: 1 },
    });
    fireEvent(element, event);
  });
};

describe('<EntryCard />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockReduceMotion = false;
    jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(360);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should show the delete button after a short swipe', () => {
    render(<ul><TestCard /></ul>);
    swipeLeft(screen.getByText('Name'), 70);

    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'open');
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('should delete after a long swipe', () => {
    render(<ul><TestCard /></ul>);
    swipeLeft(screen.getByText('Name'), 220);
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'leaving');

    act(() => { jest.advanceTimersByTime(1000); });
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('should keep the class names that merchant CSS uses for lists and their items', () => {
    render(<EntryList><TestCard /></EntryList>);

    expect(screen.getByRole('list')).toHaveClass('engage__entry-list', 'ui-shared__card-list');
    expect(screen.getByRole('listitem')).toHaveClass('engage__entry-card', 'common__list__list-item');
  });

  it('should show the messages of the entry', () => {
    render(<ul><TestCard /></ul>);

    expect(screen.getByText('Only 2 left')).toBeInTheDocument();
  });

  it('should not swipe from the quantity', () => {
    render(<ul><TestCard /></ul>);
    swipeLeft(screen.getByText('Quantity'), 220);

    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'idle');
  });

  it('should play the same movement when the button is used', () => {
    render(<ul><TestCard /></ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(screen.getByRole('listitem')).toHaveAttribute('data-state', 'leaving');
    expect(onDelete).not.toHaveBeenCalled();

    act(() => { jest.advanceTimersByTime(1000); });
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('should delete right away with reduced motion', () => {
    mockReduceMotion = true;
    render(<ul><TestCard /></ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('should still delete when the page is left during the movement', () => {
    const { unmount } = render(<ul><TestCard /></ul>);
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    unmount();

    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
