import { useRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { useImageFadeIn } from './useImageFadeIn';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));

interface TestImageProps {
  isEnabled?: boolean;
  isMainImage?: () => boolean;
  src: string;
}

const TestImage = ({ isEnabled = true, isMainImage, src }: TestImageProps) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const className = useImageFadeIn(imageRef, isEnabled, isMainImage);

  return <img ref={imageRef} src={src} alt="Boots" className={className} />;
};

const animate = jest.fn();

describe('useImageFadeIn', () => {
  let complete: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
    complete = jest.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  });

  afterEach(() => {
    complete.mockRestore();
  });

  it('hides the image until it has loaded and fades it in', () => {
    render(<TestImage src="https://example.com/1.jpg" />);
    const image = screen.getByRole('img');

    expect(image).toHaveAttribute('class');

    fireEvent.load(image);

    expect(image).not.toHaveAttribute('class');
    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('fades in only once', () => {
    render(<TestImage src="https://example.com/2.jpg" />);

    fireEvent.load(screen.getByRole('img'));
    fireEvent.load(screen.getByRole('img'));

    expect(animate).toHaveBeenCalledTimes(1);
  });

  it('shows an image that is already loaded at once', () => {
    complete.mockReturnValue(true);
    render(<TestImage src="https://example.com/3.jpg" />);

    expect(screen.getByRole('img')).not.toHaveAttribute('class');
    expect(animate).not.toHaveBeenCalled();
  });

  it('shows an image at once that has loaded before', () => {
    const { unmount } = render(<TestImage src="https://example.com/before.jpg" />);
    fireEvent.load(screen.getByRole('img'));
    unmount();
    animate.mockClear();

    render(<TestImage src="https://example.com/before.jpg" />);

    expect(screen.getByRole('img')).not.toHaveAttribute('class');
    expect(animate).not.toHaveBeenCalled();
  });

  it('shows a failed image without an animation', () => {
    render(<TestImage src="https://example.com/4.jpg" />);

    fireEvent.error(screen.getByRole('img'));

    expect(screen.getByRole('img')).not.toHaveAttribute('class');
    expect(animate).not.toHaveBeenCalled();
  });

  it('does not hide the main image', () => {
    render(<TestImage src="https://example.com/5.jpg" isMainImage={() => true} />);

    expect(screen.getByRole('img')).not.toHaveAttribute('class');

    fireEvent.load(screen.getByRole('img'));

    expect(animate).not.toHaveBeenCalled();
  });

  it('does nothing when it is disabled', () => {
    render(<TestImage src="https://example.com/6.jpg" isEnabled={false} />);

    expect(screen.getByRole('img')).not.toHaveAttribute('class');

    fireEvent.load(screen.getByRole('img'));

    expect(animate).not.toHaveBeenCalled();
  });

  it('shows the image at once when the visitor asked for less motion', () => {
    (useReduceMotion as jest.Mock).mockReturnValue(true);
    render(<TestImage src="https://example.com/7.jpg" />);

    expect(screen.getByRole('img')).not.toHaveAttribute('class');

    fireEvent.load(screen.getByRole('img'));

    expect(animate).not.toHaveBeenCalled();
  });
});
