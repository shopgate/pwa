import { Provider } from 'react-redux';
import { createStore } from 'redux';
import { render } from '@testing-library/react';
import { useImageFadeIn } from '@shopgate/engage/core/hooks/html/useImageFadeIn';
import Image from './index';

jest.mock('@shopgate/engage/core/hooks/html/useImageFadeIn', () => ({
  useImageFadeIn: jest.fn(),
}));

const small = {
  width: 440,
  height: 440,
};
const large = {
  width: 1024,
  height: 1024,
};

const renderImage = (resolutions: { width: number; height: number }[]) => render((
  <Provider store={createStore(() => ({}))}>
    <Image src="https://example.com/a.jpg" resolutions={resolutions} />
  </Provider>
));

describe('<Image /> fade in', () => {
  it('fades in an image with a single resolution', () => {
    renderImage([small]);

    expect(useImageFadeIn).toHaveBeenLastCalledWith(expect.anything(), true);
  });

  it('does not fade in an image with a preview', () => {
    renderImage([small, large]);

    expect(useImageFadeIn).toHaveBeenLastCalledWith(expect.anything(), false);
  });
});
