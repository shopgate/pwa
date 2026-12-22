let isCoveringStatusBar = false;

/**
 * Tells whether the open search shows its header behind the status bar, so the app bar below
 * must not report its colors.
 * @returns Whether the search covers the status bar.
 */
export const isSearchCoveringStatusBar = () => isCoveringStatusBar;

/**
 * Marks whether the open search shows its header behind the status bar.
 * @param covering Whether the search covers the status bar.
 */
export const setSearchCoveringStatusBar = (covering: boolean) => {
  isCoveringStatusBar = covering;
};
