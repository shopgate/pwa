/** @jest-environment jsdom */

import { YouTube } from './index';

const videos = [
  'https://youtube.com/fooo?enablejsapi=0&controls=0',
  'https://youtube.com/fooo?controls=0&enablejsapi=0',
  'https://youtube.com/fooo',
  'https://youtube-nocookie.com/fooo?controls=0',
];

jest.mock('@shopgate/engage/core/helpers', () => ({
  logger: {
    error: jest.fn(),
  },
  i18n: {
    text: jest.fn(key => key),
  },
}));

/**
 * Create a fresh HTMLDocument containing iframes with the given srcs.
 * Returns a Document to match your original call sites.
 * @param {string[]} srcs A list of video URLs.
 * @returns {Document}
 */
const createDocumentWithIframes = (srcs) => {
  const doc = document.implementation.createHTMLDocument('test');
  doc.body.innerHTML = srcs.map(src => `<iframe src="${src}"></iframe>`).join('');
  return doc;
};

/**
 * Creates a DOM "container" Document.
 * @param {string[]} srcs A list of video URLs.
 * @returns {Document}
 */
const createContainer = (srcs) => {
  const doc = document.implementation.createHTMLDocument('container');
  const iframes = srcs.map(src => `<iframe src="${src}"></iframe>`).join('');
  doc.body.innerHTML = `<div>${iframes}</div>`;
  return doc;
};

/**
 * Creates a mocked document with iframes.
 * @param {string[]} srcs A list of video URLs.
 * @returns {Document}
 */
const createMockedDocument = srcs => createDocumentWithIframes(srcs);

describe('YouTube media provider', () => {
  let instance;

  beforeEach(() => {
    instance = new YouTube();
    instance.responsify = jest.fn();
  });

  describe('.getMediaContainers()', () => {
    it('should return all YouTube iframes', () => {
      const container = createContainer([videos[0], videos[3], 'random/url']);
      const result = instance.getMediaContainers(container);
      expect(result).toMatchSnapshot();
      expect(result).toHaveLength(2);
    });
  });

  describe('.add()', () => {
    it('should add multiple containers as expected', () => {
      const containerOne = createContainer([videos[0]]);
      const containerTwo = createContainer([videos[1]]);
      const iframesOne = containerOne.querySelectorAll('iframe');
      const iframesTwo = containerTwo.querySelectorAll('iframe');

      instance.add(containerOne);
      instance.add(containerTwo);
      instance.add(containerOne);

      expect(instance.containers.size).toBe(2);
      expect(instance.containers.get(containerOne)).toEqual(iframesOne);
      expect(instance.containers.get(containerTwo)).toEqual(iframesTwo);
    });

    it('should not add a container when it does not contain a video', () => {
      const doc = document.implementation.createHTMLDocument('plain');
      doc.body.innerHTML = '<p>Some HTML content</p>';

      instance.add(doc);
      expect(instance.containers.size).toBe(0);
    });
  });

  describe('.remove()', () => {
    it('should remove containers as expected', () => {
      const containerOne = createContainer([videos[0]]);
      const containerTwo = createContainer([videos[1]]);
      const iframesOne = containerOne.querySelectorAll('iframe');

      instance.add(containerOne);
      instance.add(containerTwo);

      instance.remove(containerTwo);

      expect(instance.containers.size).toBe(1);
      expect(instance.containers.get(containerTwo)).toBeUndefined();
      expect(instance.containers.get(containerOne)).toEqual(iframesOne);

      instance.remove(containerOne);

      expect(instance.containers.size).toBe(0);
    });
  });

  describe('.stop()', () => {
    it('should stop all YouTube videos of the current page', () => {
      document.body.innerHTML = `
        <iframe src="https://youtube.com/fooo"></iframe>
        <iframe src="https://youtube-nocookie.com/fooo"></iframe>
        <iframe src="https://example.com/map"></iframe>
      `;
      const [youtube, youtubeNoCookie, map] = Array.from(document.querySelectorAll('iframe'));
      jest.spyOn(youtube.contentWindow, 'postMessage').mockImplementation(() => {});
      jest.spyOn(youtubeNoCookie.contentWindow, 'postMessage').mockImplementation(() => {});
      jest.spyOn(map.contentWindow, 'postMessage').mockImplementation(() => {});

      instance.stop();

      const stopCommand = '{"event":"command","func":"stopVideo","args":[]}';
      expect(youtube.contentWindow.postMessage).toHaveBeenCalledWith(stopCommand, '*');
      expect(youtubeNoCookie.contentWindow.postMessage).toHaveBeenCalledWith(stopCommand, '*');
      expect(map.contentWindow.postMessage).not.toHaveBeenCalled();
    });
  });

  describe('.applyIframeOptimizations()', () => {
    it('should optimize multiple containers', () => {
      const document = createMockedDocument([videos[0], videos[1]]);

      const iframes = document.querySelectorAll('iframe');

      instance.applyIframeOptimizations(document);

      expect(instance.responsify).toHaveBeenCalledTimes(2);
      expect(instance.responsify).toHaveBeenNthCalledWith(1, iframes[0]);
      expect(instance.responsify).toHaveBeenNthCalledWith(2, iframes[1]);
    });

    it('should optimize different types of YouTube videos', () => {
      const document = createMockedDocument(videos);

      instance.applyIframeOptimizations(document);

      const iframes = document.querySelectorAll('iframe');

      iframes.forEach(({ src }) => {
        const [, query = ''] = src.split('?');
        const urlParams = new URLSearchParams(query);

        expect(urlParams.get('enablejsapi')).toBe('1');
        expect(urlParams.get('controls')).toBe('1');
      });
    });
  });
});
