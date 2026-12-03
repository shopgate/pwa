export const TEXT_CATALOG_PATTERN = '/shopgate-internal-text-catalog';

/**
 * Checks whether the app was opened on the hidden text catalog route of the admin.
 * @returns Whether the current url is the text catalog route.
 */
export const isTextCatalogRoute = (): boolean =>
  window.location.pathname.endsWith(TEXT_CATALOG_PATTERN);
