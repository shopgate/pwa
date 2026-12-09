import type { Layout } from '../theme/createTheme/layout';

/**
 * Bar of the theme layout with a left and a right inset.
 */
export type BarRegion = 'topBar' | 'bottomBar';

/**
 * Screen edge a bar keeps clear of.
 */
export type BarSide = 'left' | 'right';

/**
 * Builds how far a bar's content keeps clear of one screen edge: the region's extra room on that
 * side (its inset minus the other side's, which takes out UIKit's bar margin), but at least the
 * safe area.
 * @param layout The theme layout, `theme.layout`.
 * @param bar The bar region.
 * @param side The screen edge.
 * @returns A CSS `max()` expression.
 */
export const getBarClearance = (layout: Layout, bar: BarRegion, side: BarSide) => {
  const { insetLeft, insetRight } = layout[bar];
  const [inset, other] = side === 'left' ? [insetLeft, insetRight] : [insetRight, insetLeft];
  return `max(${layout.safeArea[side]}, calc(${inset} - ${other}))`;
};

/**
 * Builds how far a bar's clearance of one screen edge reaches beyond the safe area, for content
 * inside a container that already keeps clear of the safe area.
 * @param layout The theme layout, `theme.layout`.
 * @param bar The bar region.
 * @param side The screen edge.
 * @returns A CSS `calc()` expression.
 */
export const getBarClearanceBeyondSafeArea = (layout: Layout, bar: BarRegion, side: BarSide) => (
  `calc(${getBarClearance(layout, bar, side)} - ${layout.safeArea[side]})`
);
