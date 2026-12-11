import {
  getCanSelectColorScheme,
  getCategoryImageRatio,
  getCategorySettings,
  getProductFilterBarSettings,
  getDefaultColorSchemeMode,
  getProductGallerySettings,
  getShowDiscountBadgeOnProductPage,
  getShowManufacturerOnProductPage,
  getShowReviews,
  getShowWriteReview,
  getTabBarItems,
  getTypographyFontCssUrls,
  getTypographySettings,
  getWidgetMediaMargins,
  getWidgetButtonMargins,
  getWidgetDefaultMargins,
} from './appSettings';
import { DEFAULT_APP_SETTINGS } from '../reducers/appSettings';
import type {
  AppearanceSettings,
  AppSettings,
  AppSettingsState,
  ProductGallerySettings,
  ProductManufacturerSettings,
  ProductRatingSettings,
  TypographySettings,
  WidgetSettings,
} from '../types/appSettings';

const stateWithSettings = (settings: Partial<AppSettings>): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      ...settings,
    },
  },
});

const stateWith = (typography: TypographySettings): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      typography,
    },
  },
});

const stateWithAppearance = (appearance: AppearanceSettings): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      appearance,
    },
  },
});

const stateWithWidgets = (widgets: Partial<WidgetSettings>): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      widgets: {
        ...DEFAULT_APP_SETTINGS.widgets,
        ...widgets,
      },
    },
  },
});

const stateWithManufacturer = (manufacturer: ProductManufacturerSettings): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      product: {
        ...DEFAULT_APP_SETTINGS.product,
        manufacturer,
      },
    },
  },
});

const stateWithRating = (rating: Partial<ProductRatingSettings>): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      product: {
        ...DEFAULT_APP_SETTINGS.product,
        rating: {
          ...DEFAULT_APP_SETTINGS.product.rating,
          ...rating,
        },
      },
    },
  },
});

const stateWithGallery = (gallery: ProductGallerySettings): AppSettingsState => ({
  settings: {
    appSettings: {
      ...DEFAULT_APP_SETTINGS,
      product: {
        ...DEFAULT_APP_SETTINGS.product,
        gallery,
      },
    },
  },
});

describe('settings/selectors/appSettings', () => {
  describe('getShowManufacturerOnProductPage', () => {
    it('returns the configured setting', () => {
      expect(getShowManufacturerOnProductPage(stateWithManufacturer({
        showOnProductPage: false,
      }))).toBe(false);
    });

    it('shows the manufacturer when the slice is missing', () => {
      expect(getShowManufacturerOnProductPage({} as AppSettingsState)).toBe(true);
    });
  });

  describe('getShowDiscountBadgeOnProductPage', () => {
    it('returns the configured setting', () => {
      expect(getShowDiscountBadgeOnProductPage(stateWithSettings({
        product: {
          ...DEFAULT_APP_SETTINGS.product,
          discountBadge: { showOnProductPage: false },
        },
      }))).toBe(false);
    });

    it('shows the discount badge when the slice is missing', () => {
      expect(getShowDiscountBadgeOnProductPage({} as AppSettingsState)).toBe(true);
    });
  });

  describe('getShowReviews', () => {
    it('returns the configured setting', () => {
      expect(getShowReviews(stateWithRating({ showReviews: false }))).toBe(false);
      expect(getShowReviews(stateWithRating({ showReviews: true }))).toBe(true);
    });

    it('falls back to the app config when the slice is missing', () => {
      expect(getShowReviews({} as AppSettingsState)).toBe(true);
    });
  });

  describe('getShowWriteReview', () => {
    it('returns the configured setting', () => {
      expect(getShowWriteReview(stateWithRating({ showWriteReview: false }))).toBe(false);
      expect(getShowWriteReview(stateWithRating({ showWriteReview: true }))).toBe(true);
    });

    it('falls back to the app config when the slice is missing', () => {
      expect(getShowWriteReview({} as AppSettingsState)).toBe(true);
    });
  });

  describe('getProductGallerySettings', () => {
    it('returns the configured setting', () => {
      expect(getProductGallerySettings(stateWithGallery({
        pagination: 'fraction',
        thumbnails: true,
      }))).toEqual({
        pagination: 'fraction',
        thumbnails: true,
      });
    });

    it('uses bullets when the slice is missing', () => {
      expect(getProductGallerySettings({} as AppSettingsState)).toEqual({
        pagination: 'bullets',
        thumbnails: false,
      });
    });
  });

  describe('getWidgetMediaMargins', () => {
    it('returns the configured media widget margins', () => {
      const mediaMargins = {
        top: 16,
        bottom: 16,
        left: 8,
        right: 8,
      };

      expect(getWidgetMediaMargins(stateWithWidgets({ mediaMargins }))).toEqual(mediaMargins);
    });

    it('falls back to the defaults when the slice is missing', () => {
      expect(getWidgetMediaMargins({} as AppSettingsState))
        .toEqual(DEFAULT_APP_SETTINGS.widgets.mediaMargins);
    });

    it('falls back to the defaults when the branch is missing', () => {
      const state = {
        settings: { appSettings: { } },
      } as AppSettingsState;

      expect(getWidgetMediaMargins(state)).toEqual(DEFAULT_APP_SETTINGS.widgets.mediaMargins);
    });
  });

  describe('getWidgetButtonMargins', () => {
    it('returns the configured button widget margins', () => {
      const buttonMargins = {
        top: 12,
        bottom: 12,
        left: 0,
        right: 0,
      };

      expect(getWidgetButtonMargins(stateWithWidgets({ buttonMargins }))).toEqual(buttonMargins);
    });

    it('falls back to the defaults when the branch is missing', () => {
      const state = {
        settings: { appSettings: { } },
      } as AppSettingsState;

      expect(getWidgetButtonMargins(state)).toEqual(DEFAULT_APP_SETTINGS.widgets.buttonMargins);
    });
  });

  describe('getWidgetDefaultMargins', () => {
    it('returns the margins of every widget group', () => {
      const widgets = {
        mediaMargins: {
          top: 16,
          bottom: 16,
          left: 8,
          right: 8,
        },
        buttonMargins: {
          top: 12,
          bottom: 12,
          left: 0,
          right: 0,
        },
      };

      expect(getWidgetDefaultMargins(stateWithWidgets(widgets))).toEqual(widgets);
    });

    it('falls back to the defaults when the slice is missing', () => {
      expect(getWidgetDefaultMargins({} as AppSettingsState)).toEqual(DEFAULT_APP_SETTINGS.widgets);
    });
  });

  describe('getDefaultColorSchemeMode', () => {
    it('returns the configured color scheme', () => {
      expect(getDefaultColorSchemeMode(stateWithAppearance({ defaultColorSchemeMode: 'dark' }))).toBe('dark');
    });

    it('falls back to the default when the slice is missing', () => {
      expect(getDefaultColorSchemeMode({} as AppSettingsState)).toBe('light');
    });

    it('maps a selectable setting to the system mode', () => {
      expect(getDefaultColorSchemeMode(stateWithAppearance({ defaultColorSchemeMode: 'selectable' }))).toBe('system');
    });

    it('falls back to the default when the branch is missing', () => {
      const state = {
        settings: { appSettings: { } },
      } as AppSettingsState;

      expect(getDefaultColorSchemeMode(state)).toBe('light');
    });
  });

  describe('getCanSelectColorScheme', () => {
    it('allows selecting while the setting is selectable', () => {
      expect(getCanSelectColorScheme(stateWithAppearance({ defaultColorSchemeMode: 'selectable' }))).toBe(true);
    });

    it('does not allow selecting while a color scheme is configured', () => {
      expect(getCanSelectColorScheme(stateWithAppearance({ defaultColorSchemeMode: 'dark' }))).toBe(false);
    });

    it('does not allow selecting when the slice is missing', () => {
      expect(getCanSelectColorScheme({} as AppSettingsState)).toBe(false);
    });
  });

  describe('getTypographySettings', () => {
    it('falls back to the defaults when the slice is missing', () => {
      expect(getTypographySettings({} as AppSettingsState)).toEqual({ variants: {} });
    });
  });

  describe('getTypographyFontCssUrls', () => {
    it('is empty by default', () => {
      expect(getTypographyFontCssUrls(stateWith({ variants: {} }))).toEqual([]);
    });

    it('puts the global file before the variant ones', () => {
      const urls = getTypographyFontCssUrls(stateWith({
        fontCssUrl: 'global.css',
        variants: {
          h1: { fontCssUrl: 'h1.css' },
          body1: { fontCssUrl: 'body1.css' },
        },
      }));

      expect(urls[0]).toBe('global.css');
      expect(urls).toHaveLength(3);
      expect(urls).toEqual(expect.arrayContaining(['h1.css', 'body1.css']));
    });

    it('returns the variant files when no global one is configured', () => {
      const urls = getTypographyFontCssUrls(stateWith({
        variants: { h1: { fontCssUrl: 'h1.css' } },
      }));

      expect(urls).toEqual(['h1.css']);
    });

    it('lists a url once when it is configured globally and for a variant', () => {
      const urls = getTypographyFontCssUrls(stateWith({
        fontCssUrl: 'brand.css',
        variants: {
          h1: { fontCssUrl: 'brand.css' },
          h2: { fontCssUrl: 'display.css' },
        },
      }));

      expect(urls).toEqual(['brand.css', 'display.css']);
    });

    it('lists a url once when two variants share it', () => {
      const urls = getTypographyFontCssUrls(stateWith({
        variants: {
          h1: { fontCssUrl: 'display.css' },
          h2: { fontCssUrl: 'display.css' },
        },
      }));

      expect(urls).toEqual(['display.css']);
    });

    it('drops variants that carry no url', () => {
      const urls = getTypographyFontCssUrls(stateWith({
        fontCssUrl: '',
        variants: {
          h1: {},
          h2: { fontCssUrl: 'h2.css' },
          h3: { fontCssUrl: undefined },
        },
      }));

      expect(urls).toEqual(['h2.css']);
    });
  });

  describe('getCategorySettings', () => {
    it('returns the configured settings', () => {
      const category = {
        ...DEFAULT_APP_SETTINGS.category,
        layout: 'grid' as const,
        showImages: true,
      };

      expect(getCategorySettings(stateWithSettings({ category }))).toEqual(category);
    });

    it('returns the defaults when the slice is missing', () => {
      expect(getCategorySettings({} as AppSettingsState)).toEqual(DEFAULT_APP_SETTINGS.category);
    });
  });

  describe('getCategoryImageRatio', () => {
    it('returns the configured ratio', () => {
      const images = {
        ...DEFAULT_APP_SETTINGS.images,
        category: {
          ratio: {
            width: 4,
            height: 3,
          },
        },
      };

      expect(getCategoryImageRatio(stateWithSettings({ images }))).toEqual({
        width: 4,
        height: 3,
      });
    });

    it('returns a square when the slice is missing', () => {
      expect(getCategoryImageRatio({} as AppSettingsState)).toEqual({
        width: 1,
        height: 1,
      });
    });
  });

  describe('getProductFilterBarSettings', () => {
    it('returns the configured settings', () => {
      const product = {
        ...DEFAULT_APP_SETTINGS.product,
        filterBar: {
          showSubcategoryChips: true,
          showOnParentCategories: true,
          hideOnScroll: false,
        },
      };

      expect(getProductFilterBarSettings(stateWithSettings({ product })))
        .toEqual(product.filterBar);
    });

    it('hides on scroll when the slice is missing', () => {
      expect(getProductFilterBarSettings({} as AppSettingsState)).toEqual({
        showSubcategoryChips: false,
        showOnParentCategories: false,
        hideOnScroll: true,
      });
    });
  });

  describe('getTabBarItems', () => {
    it('returns the configured items', () => {
      const items = [
        {
          action: 'cart',
          icon: 'heart',
          link: '',
        },
        {
          action: 'home',
          icon: '',
          link: '',
        },
      ];
      const navigation = {
        ...DEFAULT_APP_SETTINGS.navigation,
        tabBar: {
          ...DEFAULT_APP_SETTINGS.navigation.tabBar,
          items,
        },
      };

      expect(getTabBarItems(stateWithSettings({ navigation }))).toEqual(items);
    });

    it('returns undefined while the merchant kept the default list', () => {
      expect(getTabBarItems(stateWithSettings({}))).toBeUndefined();
    });

    it('returns undefined when the slice is missing', () => {
      expect(getTabBarItems({} as AppSettingsState)).toBeUndefined();
    });
  });
});
