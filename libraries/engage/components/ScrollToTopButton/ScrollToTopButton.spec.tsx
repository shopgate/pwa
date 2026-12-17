import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import { scrollViewToTop } from '../View/scrollToTop';
import ScrollToTopButton from './ScrollToTopButton';

jest.mock('@shopgate/engage/core/helpers', () => ({
  i18n: {
    text: (key: string) => key,
  },
}));
jest.mock('../View/scrollToTop', () => ({
  scrollViewToTop: jest.fn(),
}));
jest.mock('../v2', () => ({
  IconButton: ({ 'aria-label': label, onClick }: { 'aria-label': string; onClick: () => void }) => (
    <button type="button" aria-label={label} onClick={onClick} />
  ),
}));

let reportFirstScreen: (isIntersecting: boolean, height: number) => void;

beforeAll(() => {
  window.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
    reportFirstScreen = (isIntersecting, height) => act(() => {
      callback([{
        isIntersecting,
        boundingClientRect: { height },
      } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    return {
      observe: jest.fn(),
      disconnect: jest.fn(),
    };
  }) as unknown as typeof IntersectionObserver;
});

describe('<ScrollToTopButton />', () => {
  it('is hidden at the top of the list', () => {
    render(<ScrollToTopButton />);
    reportFirstScreen(true, 600);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows once the first screen is scrolled out and hides at the top again', () => {
    render(<ScrollToTopButton />);

    reportFirstScreen(false, 600);
    expect(screen.getByRole('button', { name: 'common.scroll_to_top' })).toBeVisible();

    reportFirstScreen(true, 600);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('stays hidden while another page covers the list', () => {
    render(<ScrollToTopButton />);
    reportFirstScreen(false, 0);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('scrolls the view to the top', () => {
    render(<ScrollToTopButton />);
    reportFirstScreen(false, 600);

    fireEvent.click(screen.getByRole('button'));

    expect(scrollViewToTop).toHaveBeenCalledTimes(1);
  });
});
