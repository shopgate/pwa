import {
  act, fireEvent, render, screen,
} from '@testing-library/react';
import '@testing-library/jest-dom';
import LookMedia from './LookMedia';

jest.mock('@shopgate/engage/core/helpers', () => ({
  i18n: {
    text: (key: string) => key,
  },
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppEventOnReturnFromBackground: jest.fn(),
}));
jest.mock('@shopgate/engage/a11y/components', () => ({
  VisuallyHidden: ({ children }: { children: string }) => <span>{children}</span>,
}));
jest.mock('../../components/ResponsiveWidgetImage', () => ({ src, alt }: { src: string; alt: string }) => (
  <img src={src} alt={alt} />
));

let setIntersecting: (isIntersecting: boolean) => void;

beforeAll(() => {
  window.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
    setIntersecting = isIntersecting => act(() => {
      callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    return {
      observe: jest.fn(),
      disconnect: jest.fn(),
    };
  }) as unknown as typeof IntersectionObserver;
});

Object.defineProperty(window.HTMLMediaElement.prototype, 'muted', {
  value: false,
  writable: true,
});
const play = jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
const pause = jest.spyOn(window.HTMLMediaElement.prototype, 'pause').mockReturnValue();

const image = {
  url: 'https://example.com/city.jpg',
  altText: 'City look',
};

const videoLook = {
  image,
  videoUrl: 'https://example.com/city.mp4',
};

describe('<LookMedia />', () => {
  beforeEach(() => {
    play.mockClear();
    pause.mockClear();
  });

  it('shows the image of a look without video', () => {
    render(<LookMedia look={{ image }} borderRadius="0" />);

    expect(screen.getByRole('img', { name: 'City look' })).toHaveAttribute('src', 'https://example.com/city.jpg');
  });

  it('shows the image when the video url is not https', () => {
    const look = {
      image,
      videoUrl: 'http://example.com/city.mp4',
    };
    render(<LookMedia look={look} borderRadius="0" />);

    expect(screen.getByRole('img', { name: 'City look' })).toBeInTheDocument();
  });

  it('plays the video muted in a loop only while it is on screen', () => {
    const { container } = render(<LookMedia look={videoLook} borderRadius="0" />);
    const video = container.querySelector('video');

    expect(video).toHaveAttribute('poster', 'https://example.com/city.jpg');
    expect(video?.muted).toBe(true);
    expect(video).toHaveAttribute('loop');
    expect(play).not.toHaveBeenCalled();

    setIntersecting(true);
    expect(play).toHaveBeenCalledTimes(1);

    setIntersecting(false);
    expect(pause).toHaveBeenCalled();
  });

  it('pauses and plays the video with the button', () => {
    render(<LookMedia look={videoLook} borderRadius="0" />);
    setIntersecting(true);
    pause.mockClear();

    fireEvent.click(screen.getByRole('button', { name: 'page.lookbook.pause_video' }));
    expect(pause).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'page.lookbook.play_video' }));
    expect(play).toHaveBeenCalledTimes(3);
  });

  it('offers to play the video when the browser blocks autoplay', async () => {
    play.mockRejectedValueOnce(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
    render(<LookMedia look={videoLook} borderRadius="0" />);
    setIntersecting(true);

    expect(await screen.findByRole('button', { name: 'page.lookbook.play_video' })).toBeInTheDocument();
  });

  it('plays the new video when the video url changes', () => {
    const { rerender } = render(<LookMedia look={videoLook} borderRadius="0" />);
    setIntersecting(true);

    const beachLook = {
      image,
      videoUrl: 'https://example.com/beach.mp4',
    };
    rerender(<LookMedia look={beachLook} borderRadius="0" />);
    expect(play).toHaveBeenCalledTimes(2);
  });
});
