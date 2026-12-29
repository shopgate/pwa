import type { Layout } from '../theme/createTheme/layout';

/**
 * Side margins and paddings of an element that bleeds through the safe area padding of its
 * parent.
 */
export interface SafeAreaBleed {
  /**
   * Pulls the element to the left screen edge.
   */
  marginLeft: string;
  /**
   * Pulls the element to the right screen edge.
   */
  marginRight: string;
  /**
   * Keeps the content clear of the left safe area.
   */
  paddingLeft: string;
  /**
   * Keeps the content clear of the right safe area.
   */
  paddingRight: string;
}

/**
 * Builds the styles that let an element inside the safe area padding of the page content reach
 * the screen edges with its background, while its content stays inside the safe area.
 * @param layout The theme layout, `theme.layout`.
 * @returns The side margins and paddings.
 */
export const getSafeAreaBleed = (layout: Layout): SafeAreaBleed => ({
  marginLeft: `calc(-1 * ${layout.safeArea.left})`,
  marginRight: `calc(-1 * ${layout.safeArea.right})`,
  paddingLeft: layout.safeArea.left,
  paddingRight: layout.safeArea.right,
});
