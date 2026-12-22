/**
 * Props shared by the clickable elements of the simulated device.
 */
export interface SimulatedInsetProps {
  /**
   * Tooltip of the element.
   */
  title: string;
  /**
   * The function to call when the element is clicked.
   */
  onClick: () => void;
}
