import type { AppSettingsPayload } from '@shopgate/engage/settings/types/appSettings';
import type { IconCatalog } from '@shopgate/engage/icons/types';
import type { NavigationCatalog } from '@shopgate/engage/navigation/types';
import type { ColorSchemeName } from '@shopgate/engage/styles/theme/createTheme';
import type { ADMIN_PREVIEW_FEATURES } from '../../constants';

/**
 * A preview feature that an app version supports, e.g. `iconCatalog`.
 */
export type AdminPreviewFeature = typeof ADMIN_PREVIEW_FEATURES[number];

export type CSSDeclarationValue = string | number;
export type FrontendSettingsStyling = Record<string, Record<string, CSSDeclarationValue>>;

/**
 * Safe area insets of a previewed device in CSS px.
 */
export interface PreviewSafeArea {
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
 * Top bar region of a previewed device in CSS px.
 */
export interface PreviewTopBar {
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
 * Bottom bar region of a previewed device in CSS px.
 */
export interface PreviewBottomBar {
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
 * Side bar region of a previewed device in CSS px, below the status elements in the column.
 */
export interface PreviewSideBar {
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
   * Right inset of the region.
   */
  insetRight: number;
  /**
   * Width of the region.
   */
  width: number;
}

/**
 * Insets and status elements of the device the admin previews, as the app would report them.
 */
export interface PreviewDevicePose {
  /**
   * Safe area insets.
   */
  safeArea: PreviewSafeArea;
  /**
   * Top bar region.
   */
  topBar: PreviewTopBar;
  /**
   * Bottom bar region.
   */
  bottomBar: PreviewBottomBar;
  /**
   * Side bar region, only set while the device shows a status column.
   */
  sideBar?: PreviewSideBar;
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
 * The device the admin simulates around the preview.
 */
export interface PreviewDevice {
  /**
   * The operating system whose look the "System standard" style takes on.
   */
  platform: 'ios' | 'android';
  /**
   * Insets and status elements of the device, null for a device without safe areas.
   */
  pose?: PreviewDevicePose | null;
}

export type FrontendSettingsPreviewBridgeMessage =
  | {
    type: 'receiveFrontendSettings';
    payload?: {
      styling?: FrontendSettingsStyling;
      /**
       * The merchant's custom stylesheet from the `rawStyling` inputs. Applied after the styling.
       */
      customCss?: string;
      appSettings?: AppSettingsPayload;
    };
  }
  | {
    type: 'setColorScheme';
    payload: {
      colorScheme: ColorSchemeName;
    };
  }
  | {
    /**
     * Outbound. Announces that the preview listens for messages, with the features it supports.
     */
    type: 'frontendSettingsPreviewReady';
    payload: {
      features: readonly AdminPreviewFeature[];
    };
  }
  | {
    /**
     * Outbound. Announces that the first settings payload has been applied and the app rendered
     * with it, so the admin can drop the loading overlay it shows while the preview boots.
     */
    type: 'frontendSettingsPreviewApplied';
    payload?: never;
  }
  | {
    /**
     * Inbound. Asks for the icons a merchant can replace, answered with `iconCatalog`.
     */
    type: 'requestIconCatalog';
    payload?: never;
  }
  | {
    /**
     * Outbound. The icons a merchant can replace, with their defaults.
     */
    type: 'iconCatalog';
    payload: IconCatalog;
  }
  | {
    /**
     * Inbound. Asks for the navigation catalog, answered with `navigationCatalog`.
     */
    type: 'requestNavigationCatalog';
    payload?: never;
  }
  | {
    /**
     * Outbound. Per placement the extension items a merchant can add, and the default tab bar items.
     */
    type: 'navigationCatalog';
    payload: NavigationCatalog;
  }
  | {
    /**
     * Inbound. Switches the simulated device, with its insets and status elements.
     */
    type: 'setPreviewDevice';
    /**
     * The device to simulate.
     */
    payload: PreviewDevice;
  }
  | {
    /**
     * Inbound. Starts or stops picking an element, to find its classes for custom css.
     */
    type: 'setElementPicker';
    payload: {
      active: boolean;
    };
  }
  | {
    /**
     * Inbound. Outlines the elements that match the selector, or clears the outlines with null.
     */
    type: 'highlightSelector';
    payload: {
      selector: string | null;
    };
  }
  | {
    /**
     * Outbound. The selectors of the picked element and its ancestors, closest first. Picking ends.
     */
    type: 'elementPicked';
    payload: {
      selectors: string[];
    };
  }
  | {
    /**
     * Outbound. Picking was cancelled inside the preview, e.g. with the escape key.
     */
    type: 'elementPickerStopped';
    payload?: never;
  };
