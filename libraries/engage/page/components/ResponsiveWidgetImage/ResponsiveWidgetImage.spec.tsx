import { fireEvent, render, screen } from '@testing-library/react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import ResponsiveWidgetImage from './index';

jest.mock('@shopgate/engage/a11y/hooks', () => ({
  useReduceMotion: jest.fn(),
}));
jest.mock('react-scroll-parallax', () => ({
  useParallax: () => {
    const { useRef } = jest.requireActual('react');
    return { ref: useRef(null) };
  },
}));

const animate = jest.fn();

describe('<ResponsiveWidgetImage />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useReduceMotion as jest.Mock).mockReturnValue(false);
    Element.prototype.animate = animate;
    jest.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fades in all images but those of the first widget with an image', () => {
    render((
      <div className="engage__widgets">
        <section data-widget-name="headline">Sale</section>
        <section data-widget-name="image-row">
          <ResponsiveWidgetImage src="https://example.com/1.jpg" alt="First" />
          <ResponsiveWidgetImage src="https://example.com/2.jpg" alt="Second" />
        </section>
        <section data-widget-name="image">
          <ResponsiveWidgetImage src="https://example.com/3.jpg" alt="Third" />
        </section>
      </div>
    ));

    fireEvent.load(screen.getByAltText('First'));
    fireEvent.load(screen.getByAltText('Second'));
    expect(animate).not.toHaveBeenCalled();

    fireEvent.load(screen.getByAltText('Third'));
    expect(animate).toHaveBeenCalledTimes(1);
  });
});
