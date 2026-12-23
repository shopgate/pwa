import {
  PREVIEW_DEVICE_STYLE_TAG_ID,
  PREVIEW_STYLE_TAG_ID,
  applyPreviewDevice,
  getOrCreateStyleTag,
  parsePreviewPose,
  removeStyleTag,
  serializePreviewCss,
  serializeStyling,
} from './helpers';
import type { PreviewDevicePose } from './types';

describe('FrontendSettingsPreviewBridge helpers', () => {
  describe('serializeStyling', () => {
    it('converts camelCase properties to kebab-case', () => {
      const css = serializeStyling({ '.button': { backgroundColor: 'red' } });

      expect(css).toBe('.button { background-color: red; }');
    });

    it('appends px to numeric values of length-based properties', () => {
      const css = serializeStyling({
        '.button': {
          fontSize: 16,
          marginTop: 8,
        },
      });

      expect(css).toBe('.button { font-size: 16px; margin-top: 8px; }');
    });

    it('does not append px to unitless properties', () => {
      const css = serializeStyling({
        '.button': {
          fontWeight: 700,
          lineHeight: 1.5,
          zIndex: 10,
          opacity: 0.5,
        },
      });

      expect(css).toBe('.button { font-weight: 700; line-height: 1.5; z-index: 10; opacity: 0.5; }');
    });

    it('serializes a zero value without a unit', () => {
      const css = serializeStyling({ '.button': { margin: 0 } });

      expect(css).toBe('.button { margin: 0; }');
    });

    it('passes string values through untouched', () => {
      const css = serializeStyling({ '.button': { transform: 'translateX(10px)' } });

      expect(css).toBe('.button { transform: translateX(10px); }');
    });

    it('keeps custom properties as-is and never adds a unit to them', () => {
      const css = serializeStyling({
        ':root': {
          '--primary-color': '#fff',
          '--spacing': 8,
        },
      });

      expect(css).toBe(':root { --primary-color: #fff; --spacing: 8; }');
    });

    it('joins multiple selectors with a newline', () => {
      const css = serializeStyling({
        '.a': { color: 'red' },
        '.b': { color: 'blue' },
      });

      expect(css).toBe('.a { color: red; }\n.b { color: blue; }');
    });

    it('skips selectors that have no declarations', () => {
      const css = serializeStyling({
        '.empty': {},
        '.a': { color: 'red' },
      });

      expect(css).toBe('.a { color: red; }');
    });

    it('returns an empty string when there is nothing to serialize', () => {
      expect(serializeStyling({})).toBe('');
    });
  });

  describe('serializePreviewCss', () => {
    it('adds the custom css after the styling', () => {
      expect(serializePreviewCss({ '.a': { color: 'red' } }, '.a { color: blue; }'))
        .toBe('.a { color: red; }\n.a { color: blue; }');
    });

    it('works with either part alone', () => {
      expect(serializePreviewCss(null, '.a { color: blue; }')).toBe('.a { color: blue; }');
      expect(serializePreviewCss({ '.a': { color: 'red' } }, null)).toBe('.a { color: red; }');
    });

    it('is empty without styling and custom css', () => {
      expect(serializePreviewCss(null, null)).toBe('');
      expect(serializePreviewCss({}, '')).toBe('');
    });
  });

  describe('getOrCreateStyleTag', () => {
    afterEach(() => {
      removeStyleTag();
      document.head.innerHTML = '';
    });

    it('inserts the style tag at the preview css insertion point', () => {
      document.head.innerHTML = `
        <meta name="theme-css-insertion-point" content="" />
        <link id="theme-css" rel="stylesheet" />
        <meta name="preview-css-insertion-point" content="" />
      `;

      const styleTag = getOrCreateStyleTag();
      const insertionPoint = document.querySelector('meta[name="preview-css-insertion-point"]');

      expect(insertionPoint?.nextElementSibling).toBe(styleTag);
    });

    it('keeps the style tag below the theme css file', () => {
      document.head.innerHTML = `
        <meta name="theme-css-insertion-point" content="" />
        <link id="theme-css" rel="stylesheet" />
        <meta name="preview-css-insertion-point" content="" />
      `;

      getOrCreateStyleTag();

      const ids = Array.from(document.head.children).map(child => child.id).filter(Boolean);

      expect(ids).toEqual(['theme-css', PREVIEW_STYLE_TAG_ID]);
    });

    it('appends the style tag when the insertion point is missing', () => {
      const styleTag = getOrCreateStyleTag();

      expect(document.head.lastChild).toBe(styleTag);
    });

    it('creates a style tag in the document head on first call', () => {
      const styleTag = getOrCreateStyleTag();

      expect(styleTag.tagName).toBe('STYLE');
      expect(styleTag.id).toBe(PREVIEW_STYLE_TAG_ID);
      expect(styleTag.getAttribute('type')).toBe('text/css');
      expect(document.head.contains(styleTag)).toBe(true);
    });

    it('returns the existing tag without creating a duplicate', () => {
      const first = getOrCreateStyleTag();
      const second = getOrCreateStyleTag();

      expect(second).toBe(first);
      expect(document.querySelectorAll(`#${PREVIEW_STYLE_TAG_ID}`)).toHaveLength(1);
    });
  });

  describe('removeStyleTag', () => {
    it('removes the preview style tag when it exists', () => {
      getOrCreateStyleTag();

      removeStyleTag();

      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)).toBeNull();
    });

    it('does nothing when there is no preview style tag', () => {
      expect(() => removeStyleTag()).not.toThrow();
      expect(document.getElementById(PREVIEW_STYLE_TAG_ID)).toBeNull();
    });
  });

  describe('parsePreviewPose()', () => {
    const pose: PreviewDevicePose = {
      safeArea: {
        top: 20,
        right: 84,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 24,
        insetLeft: 16,
        insetRight: 84,
        height: 48,
      },
      bottomBar: {
        insetBottom: 24,
        insetLeft: 16,
        insetRight: 84,
      },
      sideBar: {
        edge: 'right',
        insetTop: 124,
        insetBottom: 34,
        insetRight: 24,
        width: 48,
      },
      hasColumnCamera: true,
      hasHomeIndicator: true,
    };

    /**
     * Creates a pose with some values replaced.
     * @param changes The values to replace.
     * @returns The pose.
     */
    const withChanges = (changes: Record<string, unknown>): unknown => ({
      ...pose,
      ...changes,
    });

    it('should return a valid pose', () => {
      expect(parsePreviewPose(pose)).toEqual(pose);
    });

    it('should accept a pose without side bar and flags', () => {
      const plain = {
        safeArea: pose.safeArea,
        topBar: pose.topBar,
        bottomBar: pose.bottomBar,
      };

      expect(parsePreviewPose(plain)).toEqual(plain);
      expect(parsePreviewPose({
        ...plain,
        sideBar: null,
        hasIsland: false,
      })).toEqual(plain);
    });

    it('should keep only the known values', () => {
      const parsed = parsePreviewPose({
        ...pose,
        extra: 'value',
        safeArea: {
          ...pose.safeArea,
          extra: 1,
        },
        sideBar: {
          ...pose.sideBar,
          insetLeft: 879,
        },
      });

      expect(parsed).toEqual(pose);
    });

    it.each([
      ['undefined', undefined],
      ['null', null],
      ['a string', 'pose'],
      ['an array', [pose]],
    ])('should return null for %s', (_, value) => {
      expect(parsePreviewPose(value)).toBeNull();
    });

    it.each<[string, Record<string, unknown>]>([
      ['a missing safe area', { safeArea: undefined }],
      ['a missing length', {
        topBar: {
          ...pose.topBar,
          height: undefined,
        },
      }],
      ['a length as a string', {
        safeArea: {
          ...pose.safeArea,
          top: '20',
        },
      }],
      ['a length with css', {
        safeArea: {
          ...pose.safeArea,
          top: '20px; } body { display: none',
        },
      }],
      ['a negative length', {
        bottomBar: {
          ...pose.bottomBar,
          insetBottom: -1,
        },
      }],
      ['a length too large', {
        bottomBar: {
          ...pose.bottomBar,
          insetBottom: 2001,
        },
      }],
      ['NaN', {
        topBar: {
          ...pose.topBar,
          insetTop: NaN,
        },
      }],
      ['Infinity', {
        topBar: {
          ...pose.topBar,
          insetTop: Infinity,
        },
      }],
      ['another edge', {
        sideBar: {
          ...pose.sideBar,
          edge: 'left',
        },
      }],
      ['a side bar that is no object', { sideBar: 'right' }],
      ['a side bar without width', {
        sideBar: {
          ...pose.sideBar,
          width: undefined,
        },
      }],
      ['a flag as a string', { hasIsland: 'true' }],
      ['a flag as a number', { hasHomeIndicator: 1 }],
    ])('should return null for %s', (_, changes) => {
      expect(parsePreviewPose(withChanges(changes))).toBeNull();
    });
  });

  describe('applyPreviewDevice()', () => {
    const root = document.documentElement;
    const pose = parsePreviewPose({
      safeArea: {
        top: 20,
        right: 84,
        bottom: 34,
        left: 0,
      },
      topBar: {
        insetTop: 24,
        insetLeft: 16,
        insetRight: 84,
        height: 48,
      },
      bottomBar: {
        insetBottom: 24,
        insetLeft: 16,
        insetRight: 84,
      },
      sideBar: {
        edge: 'right',
        insetTop: 124,
        insetBottom: 34,
        insetRight: 24,
        width: 48,
      },
    });

    /**
     * Reads the style tag of the device.
     * @returns Its content, undefined without one.
     */
    const getDeviceCss = () => document.getElementById(PREVIEW_DEVICE_STYLE_TAG_ID)?.textContent;

    afterEach(() => {
      applyPreviewDevice();
    });

    it('should write the variables of the pose and the side bar', () => {
      applyPreviewDevice({
        platform: 'ios',
        pose,
      });

      expect(root.getAttribute('data-preview-platform')).toBe('ios');
      expect(root.getAttribute('data-side-bar')).toBe('right');
      expect(getDeviceCss()).toBe(`html { ${[
        '--safe-area-inset-top: 20px !important;',
        '--safe-area-inset-right: 84px !important;',
        '--safe-area-inset-bottom: 34px !important;',
        '--safe-area-inset-left: 0px !important;',
        '--top-bar-inset-top: 24px !important;',
        '--top-bar-inset-left: 16px !important;',
        '--top-bar-inset-right: 84px !important;',
        '--top-bar-height: 48px !important;',
        '--bottom-bar-inset-bottom: 24px !important;',
        '--bottom-bar-inset-left: 16px !important;',
        '--bottom-bar-inset-right: 84px !important;',
        '--side-bar-inset-top: 124px !important;',
        '--side-bar-inset-bottom: 34px !important;',
        '--side-bar-inset-left: calc(100vw - 72px) !important;',
        '--side-bar-inset-right: 24px !important;',
        '--side-bar-width: 48px !important;',
      ].join(' ')} }
* { scrollbar-width: none !important; }
*::-webkit-scrollbar { display: none !important; }`);
    });

    it('should keep one style tag and drop the side bar of the next pose', () => {
      applyPreviewDevice({
        platform: 'ios',
        pose,
      });
      applyPreviewDevice({
        platform: 'ios',
        pose: pose && {
          safeArea: pose.safeArea,
          topBar: pose.topBar,
          bottomBar: pose.bottomBar,
        },
      });

      expect(document.querySelectorAll(`#${PREVIEW_DEVICE_STYLE_TAG_ID}`)).toHaveLength(1);
      expect(getDeviceCss()).not.toMatch(/--side-bar/);
      expect(root.hasAttribute('data-side-bar')).toBe(false);
    });

    it('should remove the pose of a device without one', () => {
      applyPreviewDevice({
        platform: 'ios',
        pose,
      });
      applyPreviewDevice({
        platform: 'android',
        pose: null,
      });

      expect(root.getAttribute('data-preview-platform')).toBe('android');
      expect(root.hasAttribute('data-side-bar')).toBe(false);
      expect(getDeviceCss()).toBeUndefined();
    });

    it('should remove everything without a device', () => {
      applyPreviewDevice({
        platform: 'ios',
        pose,
      });
      applyPreviewDevice();

      expect(root.hasAttribute('data-preview-platform')).toBe(false);
      expect(root.hasAttribute('data-side-bar')).toBe(false);
      expect(getDeviceCss()).toBeUndefined();
    });
  });
});
