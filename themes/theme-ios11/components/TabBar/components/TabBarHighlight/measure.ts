/**
 * A box inside the tab bar, in px.
 */
export interface Box {
  /**
   * Distance to the left edge of the tab bar.
   */
  x: number;
  /**
   * Distance to the top edge of the tab bar.
   */
  y: number;
  /**
   * Width of the box.
   */
  width: number;
  /**
   * Height of the box.
   */
  height: number;
}

/**
 * Converts a box on the screen to a box inside the tab bar, without the zoom of a pressed tab bar.
 * @param tabBar The tab bar element.
 * @param rect The box on the screen.
 * @returns The box inside the tab bar.
 */
export const toTabBarBox = (
  tabBar: HTMLElement,
  rect: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>
): Box => {
  const bar = tabBar.getBoundingClientRect();
  const zoom = tabBar.offsetWidth ? bar.width / tabBar.offsetWidth : 1;

  return {
    x: (rect.left - bar.left) / zoom,
    y: (rect.top - bar.top) / zoom,
    width: rect.width / zoom,
    height: rect.height / zoom,
  };
};
