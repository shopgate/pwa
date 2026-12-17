import type { ComponentType, ReactNode } from 'react';
import {
  createEvent, fireEvent, render, screen,
} from '@testing-library/react';
import SheetComponent from './index';

jest.mock('@shopgate/engage/a11y/components');

const Sheet = SheetComponent as unknown as ComponentType<{
  allowClose?: boolean;
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  title: string;
}>;

const onClose = jest.fn();

const renderSheet = (props = {}) => {
  render((
    <Sheet isOpen title="Select a size" onClose={onClose} {...props}>
      <div data-testid="scroller">
        <button type="button">Size M</button>
      </div>
    </Sheet>
  ));

  Object.defineProperty(screen.getByRole('dialog'), 'offsetHeight', { value: 400 });
};

const touch = (
  type: 'touchStart' | 'touchMove' | 'touchEnd',
  time: number,
  y?: number,
  x = 0
) => {
  const element = screen.getByRole('button', { name: 'Size M' });
  const event = createEvent[type](element, {
    touches: y === undefined ? [] : [{
      clientX: x,
      clientY: y,
    }],
  });
  Object.defineProperty(event, 'timeStamp', { value: time });
  fireEvent(element, event);

  return event;
};

const getTransform = () => screen.getByRole('dialog').style.transform;

describe('Sheet swipe to close', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('follows the finger', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 100, 110);
    const move = touch('touchMove', 200, 150);

    expect(getTransform()).toBe('translateY(40px)');
    expect(move.defaultPrevented).toBe(true);
  });

  it('closes from where it was released when it was pulled far enough', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 100, 110);
    touch('touchMove', 1000, 240);
    touch('touchEnd', 2000);

    expect(onClose).toHaveBeenCalled();
    expect(screen.getByRole('dialog').style.getPropertyValue('--sheet-swipe-offset')).toBe('130px');
    expect(screen.getByRole('dialog').className).toContain('drawerAnimOut');
  });

  it('closes when it was pulled fast enough', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 20, 120);
    touch('touchMove', 40, 150);
    touch('touchEnd', 45);

    expect(onClose).toHaveBeenCalled();
  });

  it('closes after a fast pull when the finger rested on the sheet before', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 1000, 120);
    touch('touchMove', 1020, 150);
    touch('touchEnd', 1025);

    expect(onClose).toHaveBeenCalled();
  });

  it('moves back after a short and slow pull', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 100, 110);
    touch('touchMove', 500, 150);
    touch('touchEnd', 1000);

    expect(onClose).not.toHaveBeenCalled();
    expect(getTransform()).toBe('none');
  });

  it('leaves the touch to the content while it is scrolled', () => {
    renderSheet();
    screen.getByTestId('scroller').scrollTop = 20;
    touch('touchStart', 0, 100);
    const move = touch('touchMove', 100, 150);

    expect(getTransform()).toBe('');
    expect(move.defaultPrevented).toBe(false);
  });

  it('ignores upward and sideways swipes', () => {
    renderSheet();
    touch('touchStart', 0, 100);
    touch('touchMove', 100, 50);
    touch('touchMove', 200, 200);
    expect(getTransform()).toBe('');

    touch('touchStart', 300, 100);
    touch('touchMove', 400, 110, 40);
    expect(getTransform()).toBe('');
  });

  it('stays in place when it may not be closed', () => {
    renderSheet({ allowClose: false });
    touch('touchStart', 0, 100);
    touch('touchMove', 100, 300);
    touch('touchEnd', 200);

    expect(getTransform()).toBe('');
    expect(onClose).not.toHaveBeenCalled();
  });
});
