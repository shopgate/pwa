import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { themeConfig } from '@shopgate/engage';
import { UIEvents } from '@shopgate/engage/core/events';
import { isAndroidOs } from '@shopgate/engage/core/helpers';
import { useWidgetSettings, useScrollDirectionChange } from '@shopgate/engage/core/hooks';
import { DEFAULT_TAB_BAR_ITEMS, TAB_BAR_MAX_ITEMS } from '@shopgate/engage/navigation/constants';
import { isExtensionActionFor } from '@shopgate/engage/navigation/registry';
import {
  getAreAppSettingsHydrated,
  getTabBarItems,
  getTabBarSettings,
} from '@shopgate/engage/settings/selectors/appSettings';
import type {
  AppSettings,
  FooterBarVariant,
  NavigationActionSettings,
} from '@shopgate/engage/settings/types/appSettings';
import {
  HIDE_TAB_BAR,
  SHOW_TAB_BAR,
} from './constants';
import { getCoreTabType } from './coreTabData';

const { variables: { scroll: { offset = 100 } = {} } } = themeConfig || {};

const MIN_VISIBLE_RATIO_WITHOUT_KEYBOARD = 0.8;

/**
 * The look of the tab bar: the merchant's own or the standard of an operating system.
 */
export type TabBarStyle = 'individual' | 'ios' | 'android';

/**
 * The effective TabBar settings, resolved from either the legacy widget
 * settings or the new app settings. Mirrors the app-settings tab bar shape
 * except `favorites`, which is resolved by `useShowFavoritesCounter`.
 */
type TabBarSettings = Omit<AppSettings['navigation']['tabBar'], 'favorites' | 'items' | 'style'> & {
  /**
   * The resolved look.
   */
  style: TabBarStyle;
};

/**
 * Reads an attribute of `<html>` and follows its changes.
 * @param name The name of the attribute.
 * @returns The value, null without the attribute.
 */
const useRootAttribute = (name: string): string | null => {
  const [value, setValue] = useState(() => document.documentElement.getAttribute(name));

  useEffect(() => {
    const root = document.documentElement;
    /**
     * Takes over the current attribute value.
     */
    const update = () => {
      setValue(root.getAttribute(name));
    };
    const observer = new MutationObserver(update);

    update();
    observer.observe(root, {
      attributes: true,
      attributeFilter: [name],
    });

    return () => observer.disconnect();
  }, [name]);

  return value;
};

/**
 * Whether the tab bar takes the Android look: the platform the admin preview shows, else the OS.
 * @returns True for the Android look.
 */
export const useIsAndroidStyle = (): boolean => {
  const previewPlatform = useRootAttribute('data-preview-platform');

  return previewPlatform ? previewPlatform === 'android' : isAndroidOs;
};

/**
 * Resolves the effective TabBar settings by combining the legacy widget
 * settings with the new app settings. The app settings take priority once
 * they have been hydrated from a source (admin sync / jsonp); until then the
 * legacy widget settings are used.
 *
 * The returned settings are always complete: the legacy widget settings may be
 * empty or omit fields (`useWidgetSettings` returns `{}` when the widget is not
 * configured), so the built-in defaults are applied here. The system standard
 * decides the variant, the labels and the border by the platform, which the admin preview can
 * override with `data-preview-platform` on `<html>`.
 * @returns The merged TabBar settings.
 */
export const useTabBarSettings = (): TabBarSettings => {
  // Legacy settings system - baseline configuration. Still uses the legacy
  // 'docked' value for the fixed variant (from extension-config.json).
  const widgetSettings = useWidgetSettings('@shopgate/engage/components/TabBar') as
    Partial<Omit<TabBarSettings, 'variant'> & { variant: 'docked' | 'floating' }>;

  // New app settings system - takes priority once hydrated from a source.
  const areAppSettingsHydrated = useSelector(getAreAppSettingsHydrated);
  const tabBarSettings = useSelector(getTabBarSettings);

  const isAndroidStyle = useIsAndroidStyle();

  return useMemo(() => {
    // Until app settings are hydrated, stick with the legacy widget settings.
    // Those may be empty or partial, so apply the built-in defaults and
    // normalize the legacy 'docked' value to the app-settings vocabulary.
    if (!areAppSettingsHydrated) {
      const {
        transition = 'fade',
        variant = 'docked',
        hideOnScroll = false,
        showLabels = true,
        fixed,
      } = widgetSettings;

      return {
        style: 'individual',
        transition,
        variant: variant === 'floating' ? 'floating' : 'fixed',
        hideOnScroll,
        showLabels,
        fixed: { borderEnabled: fixed?.borderEnabled ?? true },
      };
    }

    if (tabBarSettings.style === 'system') {
      return {
        style: isAndroidStyle ? 'android' : 'ios',
        transition: tabBarSettings.transition,
        variant: isAndroidStyle ? 'fixed' : 'floating',
        hideOnScroll: tabBarSettings.hideOnScroll,
        showLabels: true,
        fixed: { borderEnabled: false },
      };
    }

    // Once hydrated, the app settings cover every field the TabBar reads.
    return {
      style: 'individual',
      transition: tabBarSettings.transition,
      variant: tabBarSettings.variant,
      hideOnScroll: tabBarSettings.hideOnScroll,
      showLabels: tabBarSettings.showLabels,
      fixed: tabBarSettings.fixed,
    };
  }, [areAppSettingsHydrated, isAndroidStyle, tabBarSettings, widgetSettings]);
};

/**
 * Hook to observe scroll events and show/hide the tab bar accordingly.
 * @param isVisible Whether the tab bar is visible (determined by visibility rules).
 */
export const useTabBarScrollObserver = (isVisible: boolean) => {
  const { hideOnScroll = false } = useTabBarSettings();

  useScrollDirectionChange({
    enabled: hideOnScroll && isVisible,
    offset,
    onlyFireOnDirectionChange: false,
    onScrollDown: () => {
      UIEvents.emit(HIDE_TAB_BAR, { scroll: true });
    },
    onScrollUp: () => {
      UIEvents.emit(SHOW_TAB_BAR, { scroll: true });
    },
  });
};

/**
 * Reads the edge the iOS app shows the status column on, from `data-side-bar` on `<html>`. The
 * attribute can disappear and come back while the device folds or rotates.
 * @returns The edge, null without a status column.
 */
export const useSideBar = (): string | null => useRootAttribute('data-side-bar');

/**
 * Layout of a bar that sits on top of the tab bar.
 */
export interface FooterBarLayout {
  variant: FooterBarVariant;
  /** Space in px between the floating bar and the tab bar. */
  gap: number;
}

/**
 * Resolves how a bar at the bottom of a page is laid out. A floating tab bar makes it float as
 * well, the system standard on Android makes it fixed, otherwise the configured variant applies.
 * @param variant The configured variant of the bar.
 * @param isWide Whether the page has its wide layout, where the bar always floats.
 * @returns The layout.
 */
export const useFooterBarLayout = (
  variant: FooterBarVariant,
  isWide = false
): FooterBarLayout => {
  const { style, variant: tabBarVariant } = useTabBarSettings();
  const isFloating = isWide || (variant === 'floating' && style !== 'android');

  return useMemo<FooterBarLayout>(() => (tabBarVariant === 'floating'
    ? {
      variant: 'floating',
      gap: 8,
    }
    : {
      variant: isFloating ? 'floating' : 'fixed',
      gap: 16,
    }), [tabBarVariant, isFloating]);
};

/**
 * A tab bar item the tab bar only reads. The default items are frozen and shared.
 */
type TabBarItem = Readonly<NavigationActionSettings>;

const HOME_ITEM = DEFAULT_TAB_BAR_ITEMS.find(({ action }) => action === 'home') as TabBarItem;

/**
 * Resolves the items the tab bar renders. Without a stored list the default items are used. Items
 * of unknown actions and repeated tabs are dropped, Home is always present and the list is cut at
 * the maximum.
 * @param stored The items the merchant configured, undefined when there are none.
 * @returns The items to render.
 */
export const resolveTabBarItems = (
  stored: readonly TabBarItem[] | undefined
): TabBarItem[] => {
  const seen = new Set<string>();
  const items = (stored ?? DEFAULT_TAB_BAR_ITEMS).filter(({ action }) => {
    const coreTabType = getCoreTabType(action);

    if (!coreTabType && !isExtensionActionFor(action, 'tabBar')) {
      return false;
    }

    const tab = coreTabType ?? action;

    if (seen.has(tab)) {
      return false;
    }

    seen.add(tab);
    return true;
  });

  const homeIndex = items.findIndex(({ action }) => action === 'home');

  if (homeIndex !== -1 && homeIndex < TAB_BAR_MAX_ITEMS) {
    return items.slice(0, TAB_BAR_MAX_ITEMS);
  }

  const home = homeIndex === -1 ? HOME_ITEM : items[homeIndex];
  const others = items.filter(({ action }) => action !== 'home');

  return [home, ...others].slice(0, TAB_BAR_MAX_ITEMS);
};

/**
 * Resolves the items the tab bar renders from the app settings. The list and its items are frozen
 * copies, since they reach extension portals.
 * @returns The items to render.
 */
export const useTabBarItems = (): readonly TabBarItem[] => {
  const stored = useSelector(getTabBarItems);
  return useMemo(
    () => Object.freeze(resolveTabBarItems(stored).map(item => Object.freeze({ ...item }))),
    [stored]
  );
};

export const useIsShrunkByKeyboard = (): boolean => {
  const [isShrunk, setIsShrunk] = useState(false);

  useEffect(() => {
    const { visualViewport } = window;

    if (!isAndroidOs || !visualViewport) {
      return undefined;
    }

    let heightWithoutKeyboard = visualViewport.height;

    const handleResize = () => {
      const { height } = visualViewport;
      const hasFocusedField = !!document.activeElement?.matches('input, textarea, [contenteditable]');

      if (!hasFocusedField || height > heightWithoutKeyboard) {
        heightWithoutKeyboard = height;
      }

      const fullHeight = Math.min(heightWithoutKeyboard, window.screen.height);
      setIsShrunk(height < fullHeight * MIN_VISIBLE_RATIO_WITHOUT_KEYBOARD);
    };

    visualViewport.addEventListener('resize', handleResize);
    return () => visualViewport.removeEventListener('resize', handleResize);
  }, []);

  return isShrunk;
};
