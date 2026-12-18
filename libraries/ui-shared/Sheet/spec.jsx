import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import UIEvents from '@shopgate/pwa-core/emitters/ui';
import { useKeyboardState } from '@shopgate/engage/core/hooks/events/useKeyboardState';
import { useBackHandler } from '@shopgate/pwa-common/components/Router/backHandler';
import Sheet, { SHEET_EVENTS } from './index';

window.requestAnimationFrame = () => {};

jest.mock('@shopgate/pwa-core/emitters/ui', () => ({
  emit: jest.fn(),
}));

jest.mock('@shopgate/engage/a11y/components');
jest.mock('@shopgate/engage/core/hooks/events/useKeyboardState', () => ({
  useKeyboardState: jest.fn(() => ({ open: false, overlap: 0, duration: 0 })),
}));

jest.mock('@shopgate/pwa-common/components/Router/backHandler', () => ({
  useBackHandler: jest.fn(),
}));

describe('<Sheet />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render closed without content', () => {
    const { container } = render(<Sheet />);

    expect(container.querySelector('section')).toHaveClass('ui-shared__sheet');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(container.querySelector('.common__backdrop')).not.toBeInTheDocument();
  });

  it('should render opened without content', () => {
    const { container } = render(<Sheet isOpen />);

    const dialog = screen.getByRole('dialog');

    expect(container.querySelector('section.ui-shared__sheet')).toContainElement(dialog);
    expect(dialog).toHaveStyle({ animationDuration: '300ms' });
    expect(dialog.className).toContain('drawerAnimIn');
    expect(dialog).toHaveTextContent('');
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(container.querySelector('.ui-shared__progress-bar')).toBeInTheDocument();
    expect(container.querySelector('.common__backdrop')).toHaveStyle({ opacity: 0.2 });
  });

  it('should render with content and title', () => {
    render((
      <Sheet isOpen title="Test-Title">
        <div>Test</div>
      </Sheet>
    ));

    const dialog = screen.getByRole('dialog');

    expect(dialog).toContainElement(screen.getByRole('heading', { name: 'Test-Title' }));
    expect(dialog).toContainElement(screen.getByRole('button', { name: 'common.close' }));
    expect(dialog).toContainElement(screen.getByText('Test'));
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
  });

  it('should keep space for the keyboard below the content', () => {
    useKeyboardState.mockReturnValueOnce({
      open: true,
      overlap: 336,
      duration: 0.25,
    });

    render((
      <Sheet isOpen>
        <div>Test</div>
      </Sheet>
    ));

    expect(screen.getByText('Test').parentElement).toHaveStyle({ paddingBottom: '336px' });
  });

  it('should call onDidOpen callback when the Sheet was opened', () => {
    const onOpen = jest.fn();
    const onDidOpen = jest.fn();

    const { rerender } = render((
      <Sheet isOpen={false} onOpen={onOpen} onDidOpen={onDidOpen}>
        <div>Test</div>
      </Sheet>
    ));

    expect(onOpen).not.toHaveBeenCalled();
    expect(onDidOpen).not.toHaveBeenCalled();

    rerender((
      <Sheet isOpen onOpen={onOpen} onDidOpen={onDidOpen}>
        <div>Test</div>
      </Sheet>
    ));

    expect(onOpen).toHaveBeenCalled();
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(onDidOpen).toHaveBeenCalled();
    expect(UIEvents.emit).toHaveBeenCalledWith(SHEET_EVENTS.OPEN);
  });

  it('should trigger onClose callback and close the Sheet', () => {
    const onCloseSpy = jest.fn();

    render((
      <Sheet isOpen title="Test-Title" onClose={onCloseSpy}>
        <div>Test</div>
      </Sheet>
    ));

    fireEvent.click(screen.getByRole('button', { name: 'common.close' }));

    expect(onCloseSpy).toHaveBeenCalled();
    expect(screen.getByRole('dialog').className).toContain('drawerAnimOut');
    expect(screen.getByRole('dialog').className).not.toContain('drawerAnimIn');

    fireEvent.animationEnd(screen.getByRole('dialog'));

    expect(UIEvents.emit).lastCalledWith(SHEET_EVENTS.CLOSE);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('should close with Escape', () => {
    const onCloseSpy = jest.fn();

    render((
      <Sheet isOpen title="Test-Title" onClose={onCloseSpy}>
        <div>Test</div>
      </Sheet>
    ));

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onCloseSpy).toHaveBeenCalled();
    expect(screen.getByRole('dialog').className).toContain('drawerAnimOut');
  });

  it('should stay open on Escape when it may not be closed', () => {
    const onCloseSpy = jest.fn();

    render((
      <Sheet isOpen allowClose={false} title="Test-Title" onClose={onCloseSpy}>
        <div>Test</div>
      </Sheet>
    ));

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onCloseSpy).not.toHaveBeenCalled();
  });

  it('should close instead of navigating back', () => {
    const onCloseSpy = jest.fn();

    render((
      <Sheet isOpen title="Test-Title" onClose={onCloseSpy}>
        <div>Test</div>
      </Sheet>
    ));

    const [enabled, onBack] = useBackHandler.mock.calls[0];
    act(() => { onBack(); });

    expect(enabled).toBe(true);
    expect(onCloseSpy).toHaveBeenCalled();
    expect(screen.getByRole('dialog').className).toContain('drawerAnimOut');
  });

  it('should leave the back navigation alone when it may not be closed', () => {
    render(<Sheet isOpen allowClose={false} />);

    expect(useBackHandler).toHaveBeenLastCalledWith(false, expect.any(Function));
  });

  it('should open', () => {
    const { rerender } = render((
      <Sheet isOpen={false} title="Test-Title">
        <div>Test</div>
      </Sheet>
    ));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender((
      <Sheet isOpen title="Test-Title">
        <div>Test</div>
      </Sheet>
    ));

    const dialog = screen.getByRole('dialog');

    expect(dialog.className).toContain('drawerAnimIn');
    expect(dialog).toContainElement(screen.getByRole('heading', { name: 'Test-Title' }));
    expect(dialog).toContainElement(screen.getByText('Test'));
  });
});
