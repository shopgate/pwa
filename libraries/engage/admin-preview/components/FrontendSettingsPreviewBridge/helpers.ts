import type {
  CSSDeclarationValue,
  FrontendSettingsStyling,
  PreviewBottomBar,
  PreviewDevice,
  PreviewDevicePose,
  PreviewSafeArea,
  PreviewSideBar,
  PreviewTopBar,
} from './types';

export const PREVIEW_STYLE_TAG_ID = 'frontend-settings-preview-overrides';

export const PREVIEW_DEVICE_STYLE_TAG_ID = 'frontend-settings-preview-device';

const SIDE_BAR_ATTRIBUTE = 'data-side-bar';
const PLATFORM_ATTRIBUTE = 'data-preview-platform';
const MAX_POSE_LENGTH = 2000;

const INSERTION_POINT_SELECTOR = 'meta[name="preview-css-insertion-point"]';

const UNITLESS_PROPERTIES = new Set([
  'font-weight',
  'line-height',
  'opacity',
  'z-index',
  'flex',
  'flex-grow',
  'flex-shrink',
  'order',
]);

const toKebabCase = (property: string) => property.replace(/[A-Z]/g, character => `-${character.toLowerCase()}`);

const stringifyValue = (property: string, value: CSSDeclarationValue) => {
  if (typeof value === 'string') return value;
  if (value === 0) return '0';
  if (property.startsWith('--') || UNITLESS_PROPERTIES.has(property)) return `${value}`;

  return `${value}px`;
};

/**
 * Converts selector/declaration maps from the preview payload into a CSS string.
 *
 * @param styling Selector-to-declarations map received from the admin preview.
 * @returns Serialized CSS that can be assigned to a style tag.
 */
export const serializeStyling = (styling: FrontendSettingsStyling) => Object.entries(styling)
  .map(([selector, declarations]) => {
    const declarationString = Object.entries(declarations)
      .map(([propertyName, value]) => {
        const cssProperty = propertyName.startsWith('--')
          ? propertyName
          : toKebabCase(propertyName);

        return `${cssProperty}: ${stringifyValue(cssProperty, value)};`;
      })
      .join(' ');

    if (!declarationString) return '';

    return `${selector} { ${declarationString} }`;
  })
  .filter(Boolean)
  .join('\n');

/**
 * Builds the preview stylesheet: the styling, then the merchant's custom css (the `rawStyling`
 * inputs), so custom css overrides the styling.
 *
 * @param styling Selector-to-declarations map received from the admin preview.
 * @param customCss The merchant's custom stylesheet.
 * @returns Serialized CSS that can be assigned to a style tag, empty when there is none.
 */
export const serializePreviewCss = (
  styling: FrontendSettingsStyling | null,
  customCss: string | null
) => [
  styling ? serializeStyling(styling) : '',
  typeof customCss === 'string' ? customCss : '',
].filter(Boolean).join('\n');

/**
 * Returns the existing preview style tag or creates it at the preview css insertion point, which
 * the html template declares directly below the theme css one. The preview has to override both
 * the defaults that theme initialization generates and the theme css file, and since all three
 * have the same specificity, only document order decides.
 *
 * Falls back to appending when the meta is absent, which is where the tag used to live before the
 * insertion points existed.
 *
 * @returns The style element used for frontend settings preview overrides.
 */
export const getOrCreateStyleTag = () => {
  let styleTag = document.querySelector<HTMLStyleElement>(`#${PREVIEW_STYLE_TAG_ID}`);

  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.setAttribute('id', PREVIEW_STYLE_TAG_ID);
    styleTag.setAttribute('type', 'text/css');

    const insertionPoint = document.querySelector(INSERTION_POINT_SELECTOR);

    if (insertionPoint) {
      insertionPoint.parentNode?.insertBefore(styleTag, insertionPoint.nextSibling);
    } else {
      document.head.appendChild(styleTag);
    }
  }

  return styleTag;
};

/**
 * Removes the preview override style tag from the document head if it exists.
 */
export const removeStyleTag = () => {
  const styleTag = document.querySelector(`#${PREVIEW_STYLE_TAG_ID}`);
  styleTag?.remove();
};

const isRecord = (value: unknown): value is Record<string, unknown> => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);

const isPoseLength = (value: unknown): value is number => (
  typeof value === 'number'
  && Number.isFinite(value)
  && value >= 0
  && value <= MAX_POSE_LENGTH
);

/**
 * Reads lengths from an untrusted object.
 * @param value The object.
 * @param keys The keys of the lengths.
 * @returns An object with only the lengths, null when one is missing or out of range.
 */
const parseLengths = <Key extends string>(
  value: unknown,
  keys: readonly Key[]
): Record<Key, number> | null => {
  if (!isRecord(value)) {
    return null;
  }

  const lengths: Partial<Record<Key, number>> = {};

  for (const key of keys) {
    const length = value[key];

    if (!isPoseLength(length)) {
      return null;
    }

    lengths[key] = length;
  }

  return lengths as Record<Key, number>;
};

/**
 * Reads the side bar of an untrusted pose.
 * @param value The side bar.
 * @returns The side bar, undefined for none, null when it is malformed.
 */
const parseSideBar = (value: unknown): PreviewSideBar | undefined | null => {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (!isRecord(value) || value.edge !== 'right') {
    return null;
  }

  const lengths = parseLengths(value, ['insetTop', 'insetBottom', 'insetRight', 'width'] as const);

  return lengths && {
    edge: 'right',
    ...lengths,
  };
};

/**
 * Reads a flag of an untrusted pose.
 * @param value The flag.
 * @returns True or undefined, null when it is malformed.
 */
const parseFlag = (value: unknown): true | undefined | null => {
  if (value === true) {
    return true;
  }

  return value === undefined || value === false ? undefined : null;
};

/**
 * Validates the pose the admin sends with `setPreviewDevice`, which arrives from another origin.
 * @param value The pose from the message.
 * @returns A pose with only the known values, null for no or a malformed pose.
 */
export const parsePreviewPose = (value: unknown): PreviewDevicePose | null => {
  if (!isRecord(value)) {
    return null;
  }

  const safeArea: PreviewSafeArea | null = parseLengths(
    value.safeArea,
    ['top', 'right', 'bottom', 'left'] as const
  );
  const topBar: PreviewTopBar | null = parseLengths(
    value.topBar,
    ['insetTop', 'insetLeft', 'insetRight', 'height'] as const
  );
  const bottomBar: PreviewBottomBar | null = parseLengths(
    value.bottomBar,
    ['insetBottom', 'insetLeft', 'insetRight'] as const
  );
  const sideBar = parseSideBar(value.sideBar);
  const hasIsland = parseFlag(value.hasIsland);
  const hasColumnCamera = parseFlag(value.hasColumnCamera);
  const hasHomeIndicator = parseFlag(value.hasHomeIndicator);

  if (
    !safeArea
    || !topBar
    || !bottomBar
    || sideBar === null
    || hasIsland === null
    || hasColumnCamera === null
    || hasHomeIndicator === null
  ) {
    return null;
  }

  return {
    safeArea,
    topBar,
    bottomBar,
    ...(sideBar && { sideBar }),
    ...(hasIsland && { hasIsland }),
    ...(hasColumnCamera && { hasColumnCamera }),
    ...(hasHomeIndicator && { hasHomeIndicator }),
  };
};

/**
 * Builds the CSS variables the app would send for a pose. The left inset of the side bar follows
 * the width of the iframe, which the admin can resize.
 * @param pose The pose.
 * @returns The stylesheet with the variables on the html element.
 */
const serializePoseCss = (pose: PreviewDevicePose) => {
  const {
    safeArea, topBar, bottomBar, sideBar,
  } = pose;
  const variables: Record<string, string> = {
    '--safe-area-inset-top': `${safeArea.top}px`,
    '--safe-area-inset-right': `${safeArea.right}px`,
    '--safe-area-inset-bottom': `${safeArea.bottom}px`,
    '--safe-area-inset-left': `${safeArea.left}px`,
    '--top-bar-inset-top': `${topBar.insetTop}px`,
    '--top-bar-inset-left': `${topBar.insetLeft}px`,
    '--top-bar-inset-right': `${topBar.insetRight}px`,
    '--top-bar-height': `${topBar.height}px`,
    '--bottom-bar-inset-bottom': `${bottomBar.insetBottom}px`,
    '--bottom-bar-inset-left': `${bottomBar.insetLeft}px`,
    '--bottom-bar-inset-right': `${bottomBar.insetRight}px`,
    ...(sideBar && {
      '--side-bar-inset-top': `${sideBar.insetTop}px`,
      '--side-bar-inset-bottom': `${sideBar.insetBottom}px`,
      '--side-bar-inset-left': `calc(100vw - ${sideBar.insetRight + sideBar.width}px)`,
      '--side-bar-inset-right': `${sideBar.insetRight}px`,
      '--side-bar-width': `${sideBar.width}px`,
    }),
  };

  const declarations = Object.entries(variables)
    .map(([name, value]) => `${name}: ${value} !important;`);

  return `html { ${declarations.join(' ')} }
* { scrollbar-width: none !important; }
*::-webkit-scrollbar { display: none !important; }`;
};

/**
 * Puts the simulated device on the html element: its platform, and the insets and status column
 * of its pose. Removes what the device doesn't set.
 * @param device The device with a pose from `parsePreviewPose`, undefined to end the simulation.
 */
export const applyPreviewDevice = (device?: PreviewDevice) => {
  const { documentElement } = document;
  const pose = device?.pose;

  if (device?.platform === 'ios' || device?.platform === 'android') {
    documentElement.setAttribute(PLATFORM_ATTRIBUTE, device.platform);
  } else {
    documentElement.removeAttribute(PLATFORM_ATTRIBUTE);
  }

  if (pose?.sideBar) {
    documentElement.setAttribute(SIDE_BAR_ATTRIBUTE, pose.sideBar.edge);
  } else {
    documentElement.removeAttribute(SIDE_BAR_ATTRIBUTE);
  }

  if (!pose) {
    document.getElementById(PREVIEW_DEVICE_STYLE_TAG_ID)?.remove();
    return;
  }

  let styleTag = document.getElementById(PREVIEW_DEVICE_STYLE_TAG_ID);

  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = PREVIEW_DEVICE_STYLE_TAG_ID;
    document.head.appendChild(styleTag);
  }

  styleTag.textContent = serializePoseCss(pose);
};
