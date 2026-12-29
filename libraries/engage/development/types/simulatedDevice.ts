/**
 * Ids of the devices the development tools can simulate.
 */
export type SimulatedDeviceId = 'iphone-17' | 'duo-outer' | 'duo-inner' | 'ipad-air-11';

/**
 * Size of the browser window a pose was measured with.
 */
export interface SimulatedViewport {
  /**
   * Width in px.
   */
  width: number;
  /**
   * Height in px.
   */
  height: number;
}

/**
 * Safe area insets of a pose in px.
 */
export interface SimulatedSafeArea {
  /**
   * Inset at the top edge.
   */
  top: number;
  /**
   * Inset at the right edge.
   */
  right: number;
  /**
   * Inset at the bottom edge.
   */
  bottom: number;
  /**
   * Inset at the left edge.
   */
  left: number;
}

/**
 * Top bar region of a pose in px.
 */
export interface SimulatedTopBar {
  /**
   * Top of the region.
   */
  insetTop: number;
  /**
   * Left inset including the bar margin.
   */
  insetLeft: number;
  /**
   * Right inset including the bar margin.
   */
  insetRight: number;
  /**
   * Height of the bar row.
   */
  height: number;
}

/**
 * Bottom bar region of a pose in px.
 */
export interface SimulatedBottomBar {
  /**
   * Bottom inset of the region.
   */
  insetBottom: number;
  /**
   * Left inset including the bar margin.
   */
  insetLeft: number;
  /**
   * Right inset including the bar margin.
   */
  insetRight: number;
}

/**
 * Side bar region of a pose in px, below the status elements in the column.
 */
export interface SimulatedSideBar {
  /**
   * Edge the status column is on.
   */
  edge: 'right';
  /**
   * Top of the region.
   */
  insetTop: number;
  /**
   * Bottom inset of the region.
   */
  insetBottom: number;
  /**
   * Left inset of the region.
   */
  insetLeft: number;
  /**
   * Right inset of the region.
   */
  insetRight: number;
  /**
   * Width of the region.
   */
  width: number;
}

/**
 * Values a device reports while it is held in one orientation.
 */
export interface SimulatedPose {
  /**
   * Size of the app's web view.
   */
  viewport: SimulatedViewport;
  /**
   * Safe area insets.
   */
  safeArea: SimulatedSafeArea;
  /**
   * Top bar region.
   */
  topBar: SimulatedTopBar;
  /**
   * Bottom bar region.
   */
  bottomBar: SimulatedBottomBar;
  /**
   * Side bar region, only set while the device shows its status column.
   */
  sideBar?: SimulatedSideBar;
  /**
   * Whether the clock and the other status elements sit left and right of a Dynamic Island.
   */
  hasIsland?: boolean;
  /**
   * Whether the camera sits above the clock in the status column.
   */
  hasColumnCamera?: boolean;
  /**
   * Whether the device shows a home indicator at the bottom.
   */
  hasHomeIndicator?: boolean;
}

/**
 * The values of a pose that the simulated status elements read, so other sources of poses fit.
 */
export interface SimulatedStatusPose {
  /**
   * Safe area insets.
   */
  safeArea: SimulatedSafeArea;
  /**
   * Top bar region.
   */
  topBar: SimulatedTopBar;
  /**
   * Side bar region, only set while the device shows its status column.
   */
  sideBar?: Pick<SimulatedSideBar, 'insetTop' | 'insetRight' | 'width'>;
  /**
   * Whether the clock and the other status elements sit left and right of a Dynamic Island.
   */
  hasIsland?: boolean;
  /**
   * Whether the camera sits above the clock in the status column.
   */
  hasColumnCamera?: boolean;
}

/**
 * A device the development tools can simulate.
 */
export interface SimulatedDevice {
  /**
   * Id of the device.
   */
  id: SimulatedDeviceId;
  /**
   * Name shown in the development tools.
   */
  name: string;
  /**
   * Values of the upright device.
   */
  portrait: SimulatedPose;
  /**
   * Values of the device on its side. Not set when the app stays upright on it.
   */
  landscape?: SimulatedPose;
}
