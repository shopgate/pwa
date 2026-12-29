import { createContext, useCallback, useState } from 'react';

/**
 * Reports the element of an active tab. The returned function withdraws it again.
 */
export type ReportActiveTab = (tab: HTMLElement) => () => void;

export const TabBarHighlightContext = createContext<ReportActiveTab | null>(null);

/**
 * The active tab of the tab bar.
 */
interface ActiveTab {
  /**
   * The element of the active tab, null when no tab is active.
   */
  activeTabElement: HTMLElement | null;
  /**
   * The value of the `TabBarHighlightContext`.
   */
  reportActiveTab: ReportActiveTab;
}

/**
 * Collects the tabs that report themselves as active. Core and extension tabs can be active at the
 * same time, then the latest one wins.
 * @returns The active tab.
 */
export const useActiveTab = (): ActiveTab => {
  const [activeTabs, setActiveTabs] = useState<HTMLElement[]>([]);

  const reportActiveTab = useCallback<ReportActiveTab>((tab) => {
    setActiveTabs(tabs => [...tabs, tab]);

    return () => setActiveTabs(tabs => tabs.filter(other => other !== tab));
  }, []);

  return {
    activeTabElement: activeTabs[activeTabs.length - 1] ?? null,
    reportActiveTab,
  };
};
