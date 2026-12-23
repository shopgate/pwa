export const PAGE_PREVIEW_PATTERN = '/shopgate-internal-page-preview';

/**
 * List of allowed origin patterns for admin preview iFrame communication. Both directions are
 * validated against these patterns: incoming messages are only processed when their origin matches,
 * and outgoing messages are only posted to a matching origin - either the origin of the last
 * accepted incoming message, or the origin of the embedding document.
 *
 * A "*" acts as a wildcard for one or more domain labels, so "https://*.shopgate.com" matches
 * "https://app.shopgate.com" as well as "https://next.us.admin.shopgate.com", but neither
 * "https://shopgate.com" nor "https://evil.shopgate.com.attacker.example". Every other character
 * is matched literally, which means that scheme and port always have to match exactly.
 */
export const ALLOWED_ADMIN_PREVIEW_ORIGINS = [
  'https://*.shopgate.com',
  'https://*.shopgatedev.com',
  'https://*.shopgatepg.com',
  'http://localhost.localdev.cc',
  'http://localhost:1337',
];

/**
 * Preview features this app version supports. The ready message announces them, so the admin can
 * lock settings or hide tools (e.g. the element picker) that the app in the preview doesn't have
 * yet.
 */
export const ADMIN_PREVIEW_FEATURES = [
  'iconCatalog',
  'elementPicker',
  'navigationCatalog',
  'devicePreview',
] as const;

/**
 * Tells the admin that the preview listens for messages, and which preview features it supports.
 */
export const PREVIEW_READY_MESSAGE = {
  type: 'frontendSettingsPreviewReady',
  payload: { features: ADMIN_PREVIEW_FEATURES },
} as const;

/**
 * UI event that carries the style of the status elements, as the app would send it to the native
 * app, while the frontend settings preview is active.
 */
export const PREVIEW_STATUS_BAR_STYLE_EVENT = 'adminPreviewStatusBarStyle';

/**
 * UI event the frontend settings preview emits after it applied styling, so the bars report the
 * colors behind the status elements again.
 */
export const PREVIEW_STYLING_APPLIED_EVENT = 'adminPreviewStylingApplied';
