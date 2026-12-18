import { fireEvent, render, screen } from '@testing-library/react';
import WidgetImage from './index';

const animate = jest.fn();

describe('<WidgetImage />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Element.prototype.animate = animate;
    jest.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('fades in all images but those of the first widget with an image', () => {
    render((
      <div className="common__widgets">
        <div>Sale</div>
        <div>
          <WidgetImage src="https://example.com/1.jpg" alt="First slide" />
          <WidgetImage src="https://example.com/2.jpg" alt="Second slide" />
        </div>
        <WidgetImage src="https://example.com/3.jpg" alt="Third" />
      </div>
    ));

    fireEvent.load(screen.getByAltText('First slide'));
    fireEvent.load(screen.getByAltText('Second slide'));
    expect(animate).not.toHaveBeenCalled();

    fireEvent.load(screen.getByAltText('Third'));
    expect(animate).toHaveBeenCalledTimes(1);
  });
});
