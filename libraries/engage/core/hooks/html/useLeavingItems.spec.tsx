import { act, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useLeavingItems } from './useLeavingItems';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

const shoe = { id: 'shoe' };
const shirt = { id: 'shirt' };
const hat = { id: 'hat' };

const TestList = ({ items }: { items: { id: string }[] }) => (
  <ul>
    {useLeavingItems(items).map(({ id }) => <li key={id}>{id}</li>)}
  </ul>
);

const getShownItems = () => screen.queryAllByRole('listitem').map(element => element.textContent);

const wait = (duration: number) => act(() => {
  jest.advanceTimersByTime(duration);
});

describe('useLeavingItems', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('keeps a removed item at its position until it has slid out', () => {
    const { rerender } = render(<TestList items={[shoe, shirt, hat]} />);
    const row = screen.getByText('shirt');
    rerender(<TestList items={[shoe, hat]} />);

    wait(239);
    expect(getShownItems()).toEqual(['shoe', 'shirt', 'hat']);
    expect(screen.getByText('shirt')).toBe(row);

    wait(1);
    expect(getShownItems()).toEqual(['shoe', 'hat']);
  });

  it('shows items that are removed one after the other until the last one has slid out', () => {
    const { rerender } = render(<TestList items={[shoe, shirt, hat]} />);
    rerender(<TestList items={[shirt, hat]} />);
    wait(100);
    rerender(<TestList items={[hat]} />);

    wait(239);
    expect(getShownItems()).toEqual(['shoe', 'shirt', 'hat']);

    wait(1);
    expect(getShownItems()).toEqual(['hat']);
  });

  it('finds the removed item when the previous list was changed in place', () => {
    const items = [shoe, shirt];
    const { rerender } = render(<TestList items={items} />);
    items.shift();
    rerender(<TestList items={[shirt]} />);

    expect(getShownItems()).toEqual(['shoe', 'shirt']);
  });

  it('shows new items at once', () => {
    const { rerender } = render(<TestList items={[shoe]} />);
    rerender(<TestList items={[shoe, shirt]} />);

    expect(getShownItems()).toEqual(['shoe', 'shirt']);
  });

  it('removes items at once when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    const { rerender } = render(<TestList items={[shoe, shirt]} />);
    rerender(<TestList items={[shirt]} />);

    expect(getShownItems()).toEqual(['shirt']);
  });
});
