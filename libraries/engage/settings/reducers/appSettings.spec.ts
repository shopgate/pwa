import { logger } from '@shopgate/pwa-core/helpers';
import type { AppSettings, AppSettingsPayload } from '../types/appSettings';
import { receiveAppSettings } from '../action-creators/appSettings';
import appSettings, { DEFAULT_APP_SETTINGS } from './appSettings';

// Several cases feed the reducer a fill color it is meant to reject, which logs a real warning.
jest.mock('@shopgate/pwa-core/helpers', () => ({
  logger: { warn: jest.fn() },
}));

describe('settings / reducers / appSettings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns the built-in defaults as initial state', () => {
    const state = appSettings(undefined, { type: '@@INIT' });

    expect(state).toEqual(DEFAULT_APP_SETTINGS);
    expect(state.isHydrated).toBe(false);
  });

  it('defaults to hiding empty rating stars', () => {
    // Only reachable once hydrated, so it matches the admin default rather than the legacy one.
    expect(DEFAULT_APP_SETTINGS.product.rating.showEmptyStars).toBe(false);
  });

  it('takes the review defaults from the app config', () => {
    jest.isolateModules(() => {
      jest.doMock('@shopgate/pwa-common/helpers/config', () => ({
        __esModule: true,
        default: {
          hasReviews: false,
          showWriteReview: false,
        },
      }));
      const { DEFAULT_APP_SETTINGS: defaults } = jest.requireActual<{
        DEFAULT_APP_SETTINGS: AppSettings;
      }>('./appSettings');

      expect(defaults.product.rating.showReviews).toBe(false);
      expect(defaults.product.rating.showWriteReview).toBe(false);
    });
  });

  it('keeps the review defaults when a payload omits them', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { rating: { showEmptyStars: true } },
    }));

    expect(state.product.rating).toEqual({
      ...DEFAULT_APP_SETTINGS.product.rating,
      showEmptyStars: true,
    });
  });

  it('turns reviews off when the payload does', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        rating: {
          showReviews: false,
          showWriteReview: false,
        },
      },
    }));

    expect(state.product.rating.showReviews).toBe(false);
    expect(state.product.rating.showWriteReview).toBe(false);
  });

  it.each([null, 'false', 0])('keeps the review defaults for the value %p', (value) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        rating: {
          showReviews: value,
          showWriteReview: value,
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.rating).toEqual(DEFAULT_APP_SETTINGS.product.rating);
  });

  it('defaults to showing the manufacturer on the product page', () => {
    expect(DEFAULT_APP_SETTINGS.product.manufacturer.showOnProductPage).toBe(true);
  });

  it('hides the manufacturer on the product page when the payload turns it off', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { manufacturer: { showOnProductPage: false } },
    }));

    expect(state.product.manufacturer.showOnProductPage).toBe(false);
    expect(state.product.rating).toEqual(DEFAULT_APP_SETTINGS.product.rating);
  });

  it('falls back to showing the manufacturer when a later payload omits the setting', () => {
    const hidden = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { manufacturer: { showOnProductPage: false } },
    }));
    const state = appSettings(hidden, receiveAppSettings({ product: {} }));

    expect(state.product.manufacturer.showOnProductPage).toBe(true);
  });

  it.each([null, 'false', 0])('keeps showing the manufacturer for the value %p', (value) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { manufacturer: { showOnProductPage: value } },
    } as unknown as AppSettingsPayload));

    expect(state.product.manufacturer.showOnProductPage).toBe(true);
  });

  it.each([null, 'hidden', [false]])('ignores the manufacturer branch %p', (branch) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { manufacturer: branch },
    } as unknown as AppSettingsPayload));

    expect(state.product.manufacturer).toEqual(DEFAULT_APP_SETTINGS.product.manufacturer);
  });

  it('hides the discount badge on the product page when the payload turns it off', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { discountBadge: { showOnProductPage: false } },
    }));

    expect(state.product.discountBadge.showOnProductPage).toBe(false);
  });

  it.each([
    undefined,
    null,
    { showOnProductPage: null },
    { showOnProductPage: 'false' },
  ])('keeps showing the discount badge for the branch %p', (branch) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { discountBadge: branch },
    } as unknown as AppSettingsPayload));

    expect(state.product.discountBadge.showOnProductPage).toBe(true);
  });

  it.each([undefined, null, { recentlyViewed: null }, { recentlyViewed: { show: 'no' } }])(
    'keeps showing the recently viewed products for the branch %p',
    (branch) => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        cart: branch,
        favorites: branch,
        search: branch,
        product: branch,
      } as unknown as AppSettingsPayload));

      expect(state.cart.recentlyViewed.show).toBe(true);
      expect(state.favorites.recentlyViewed.show).toBe(true);
      expect(state.search.recentlyViewed.show).toBe(true);
      expect(state.product.recentlyViewed.show).toBe(true);
    }
  );

  it('ignores unrelated actions', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, { type: 'SOME_OTHER_ACTION' });

    expect(state).toBe(DEFAULT_APP_SETTINGS);
  });

  it('hydrates from a full payload and flags isHydrated', () => {
    const settings: AppSettings = {
      navigation: {
        appBar: {
          variant: 'floating',
          showLogo: false,
          logoPosition: 'left',
          buttons: {
            left1: {
              action: 'openSearch',
              icon: '',
              link: '',
            },
            right1: {
              action: 'link',
              icon: 'locator',
              link: '/storefinder',
            },
            right2: {
              action: 'share',
              icon: '',
              link: '',
            },
          },
          floating: {
            scrollBehavior: 'scrollAway',
            home: false,
            product: true,
          },
        },
        tabBar: {
          style: 'system',
          variant: 'floating',
          transition: 'slide',
          showLabels: false,
          hideOnScroll: true,
          fixed: {
            borderEnabled: false,
          },
          favorites: {
            showCounter: false,
          },
        },
      },
      search: {
        persistentBar: {
          home: true,
          category: true,
          search: false,
          product: false,
          page: false,
          favorites: true,
          hideOnScroll: false,
        },
        showScannerIcon: false,
        recentlyViewed: { show: false },
      },
      product: {
        grid: {
          columns: {
            small: 1,
            medium: 2,
            large: 3,
          },
        },
        slider: {
          slidesPerView: {
            small: 1.2,
            medium: 2.2,
            large: 3.2,
          },
        },
        rating: {
          showEmptyStars: false,
          showReviews: false,
          showWriteReview: false,
        },
        manufacturer: {
          showOnProductPage: false,
        },
        discountBadge: {
          showOnProductPage: false,
        },
        card: {
          productName: { maxLines: 1 },
        },
        tile: {
          productName: { maxLines: 4 },
        },
        variantSelector: {
          type: 'chips',
          swatchesEnabled: true,
          swatchCharacteristics: 'Farbe',
          swatchSource: 'variantImage',
          swatchShape: 'square',
          swatchImageZoom: 200,
          swatchProperty: '',
          chipsLayout: 'scroll',
          preselect: true,
          soldOut: 'hide',
        },
        actionButtons: {
          position: 'topRight',
          addToCart: 'button',
          direction: 'vertical',
          showShareButton: true,
        },
        filterBar: {
          showSubcategoryChips: true,
          showOnParentCategories: true,
          hideOnScroll: false,
        },
        gallery: {
          pagination: 'fraction',
          thumbnails: true,
        },
        addToCartBar: {
          variant: 'floating',
          quantityPicker: true,
        },
        recentlyViewed: { show: false },
      },
      category: {
        layout: 'grid',
        grid: {
          columns: {
            small: 3,
            medium: 4,
            large: 6,
          },
        },
        showImages: true,
        showAllProducts: true,
      },
      cart: {
        paymentBar: {
          variant: 'floating',
        },
        coupon: {
          hideInput: true,
        },
        recentlyViewed: { show: false },
      },
      favorites: {
        recentlyViewed: { show: false },
      },
      cards: {
        style: 'border',
        shadow: { size: 'low' },
      },
      typography: {
        fontCssUrl: 'https://cdn.example/fonts.css',
        variants: {
          h1: { fontCssUrl: 'https://cdn.example/h1.css' },
        },
      },
      images: {
        quality: 75,
        fillColor: 'FFFFFF',
        fillTransparent: true,
        product: {
          ratio: {
            width: 1,
            height: 1,
          },
          showInnerShadow: false,
        },
        category: {
          ratio: {
            width: 4,
            height: 5,
          },
        },
      },
      appearance: {
        defaultColorSchemeMode: 'dark',
      },
      widgets: {
        mediaMargins: {
          top: 16,
          bottom: 16,
          left: 8,
          right: 8,
        },
        buttonMargins: {
          top: 12,
          bottom: 12,
          left: 4,
          right: 4,
        },
      },
      icons: {
        cart: {
          svg: '<svg viewBox="0 0 48 48"><path d="M0 0h48"/></svg>',
          keepColors: true,
        },
      },
    };

    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(settings));

    expect(state.icons).toEqual(settings.icons);
    expect(state.isHydrated).toBe(true);
    expect(state.navigation).toEqual(settings.navigation);
    expect(state.search).toEqual(settings.search);
    expect(state.product).toEqual(settings.product);
    expect(state.category).toEqual(settings.category);
    expect(state.cart).toEqual(settings.cart);
    expect(state.cards).toEqual(settings.cards);
    expect(state.appearance).toEqual(settings.appearance);
    expect(state.widgets).toEqual(settings.widgets);
  });

  it('defaults the media widget margins to zero', () => {
    expect(DEFAULT_APP_SETTINGS.widgets.mediaMargins).toEqual({
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    });
  });

  it('deep merges a partial media margins payload', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: { mediaMargins: { top: 24 } },
    }));

    expect(state.widgets.mediaMargins).toEqual({
      top: 24,
      bottom: 0,
      left: 0,
      right: 0,
    });
  });

  it('defaults the button widget margins to a vertical gap', () => {
    expect(DEFAULT_APP_SETTINGS.widgets.buttonMargins).toEqual({
      top: 16,
      bottom: 16,
      left: 0,
      right: 0,
    });
  });

  it('deep merges a partial button margins payload', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: { buttonMargins: { bottom: 24 } },
    }));

    expect(state.widgets.buttonMargins).toEqual({
      top: 16,
      bottom: 24,
      left: 0,
      right: 0,
    });
  });

  it('keeps the widget defaults when the branch is cleared', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: null,
    } as unknown as AppSettingsPayload));

    expect(state.widgets).toEqual(DEFAULT_APP_SETTINGS.widgets);
  });

  it('keeps the default of a single cleared side', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: {
        mediaMargins: {
          top: 16,
          bottom: null,
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.widgets.mediaMargins).toEqual({
      top: 16,
      bottom: 0,
      left: 0,
      right: 0,
    });
  });

  it('keeps the default of a single cleared button side', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: {
        buttonMargins: {
          top: null,
          bottom: 4,
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.widgets.buttonMargins).toEqual({
      top: 16,
      bottom: 4,
      left: 0,
      right: 0,
    });
  });

  it('keeps the product defaults when the branch is cleared', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: null,
    } as unknown as AppSettingsPayload));

    expect(state.product).toEqual(DEFAULT_APP_SETTINGS.product);
  });

  it('keeps the defaults of single cleared variant selector and action button values', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        variantSelector: {
          type: null,
          soldOut: 'hide',
        },
        actionButtons: {
          position: null,
          direction: 'vertical',
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.variantSelector).toEqual({
      ...DEFAULT_APP_SETTINGS.product.variantSelector,
      soldOut: 'hide',
    });
    expect(state.product.actionButtons).toEqual({
      ...DEFAULT_APP_SETTINGS.product.actionButtons,
      direction: 'vertical',
    });
  });

  it('stores the pagination of the product gallery', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        gallery: {
          pagination: 'bulletsBelow',
        },
      },
    }));

    expect(state.product.gallery).toEqual({
      pagination: 'bulletsBelow',
      thumbnails: false,
    });
  });

  it('stores a hidden pagination of the product gallery', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        gallery: {
          pagination: 'none',
        },
      },
    }));

    expect(state.product.gallery).toEqual({
      pagination: 'none',
      thumbnails: false,
    });
  });

  it('stores the thumbnails of the product gallery', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        gallery: {
          thumbnails: true,
        },
      },
    }));

    expect(state.product.gallery).toEqual({
      pagination: 'bullets',
      thumbnails: true,
    });
  });

  it('keeps the thumbnails of the product gallery off for an invalid value', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        gallery: {
          thumbnails: 'true',
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.gallery).toEqual({
      pagination: 'bullets',
      thumbnails: false,
    });
  });

  it.each([null, 'dots', 123, { type: 'fraction' }])(
    'keeps the default pagination of the product gallery for %p',
    (pagination) => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        product: {
          gallery: {
            pagination,
          },
        },
      } as unknown as AppSettingsPayload));

      expect(state.product.gallery).toEqual({
        pagination: 'bullets',
        thumbnails: false,
      });
    }
  );

  it('keeps the defaults of invalid variant selector and action button values', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        variantSelector: {
          type: 'constructor',
          swatchesEnabled: 'false',
          swatchImageZoom: '200',
          soldOut: 'hide',
        },
        actionButtons: {
          position: 'topLeft',
          direction: 'diagonal',
          addToCart: ['button'],
          showShareButton: 0,
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.variantSelector).toEqual({
      ...DEFAULT_APP_SETTINGS.product.variantSelector,
      soldOut: 'hide',
    });
    expect(state.product.actionButtons).toEqual(DEFAULT_APP_SETTINGS.product.actionButtons);
  });

  it.each(['chips', ['chips'], 5])('ignores the variant selector branch %p', (branch) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { variantSelector: branch },
    } as unknown as AppSettingsPayload));

    expect(state.product.variantSelector).toEqual(DEFAULT_APP_SETTINGS.product.variantSelector);
  });

  it('keeps the defaults of cleared and invalid filter bar values', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        filterBar: {
          showSubcategoryChips: 'yes',
          showOnParentCategories: true,
          hideOnScroll: null,
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.filterBar).toEqual({
      showSubcategoryChips: false,
      showOnParentCategories: true,
      hideOnScroll: true,
    });
  });

  it('keeps the category defaults when the branch is cleared', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      category: null,
    } as unknown as AppSettingsPayload));

    expect(state.category).toEqual(DEFAULT_APP_SETTINGS.category);
  });

  it('keeps the defaults of cleared and invalid category values', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      category: {
        layout: 'chips',
        showImages: true,
        showAllProducts: 1,
        grid: {
          columns: {
            small: null,
            large: 5,
          },
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.category).toEqual({
      layout: 'list',
      showImages: true,
      showAllProducts: false,
      grid: {
        columns: {
          small: 2,
          medium: 3,
          large: 5,
        },
      },
    });
  });

  it('keeps a medium column count of the category grid', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      category: {
        grid: {
          columns: {
            small: 2,
            medium: 3,
            large: 'five',
          },
        },
      },
    } as unknown as AppSettingsPayload));

    expect(state.category.grid.columns).toEqual({
      small: 2,
      medium: 3,
      large: 4,
    });
  });

  it('falls back to the category and filter bar defaults when a later payload omits them', () => {
    const configured = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      category: {
        layout: 'grid',
        showAllProducts: true,
      },
      product: { filterBar: { showSubcategoryChips: true } },
    }));
    const state = appSettings(configured, receiveAppSettings({ product: {} }));

    expect(state.category).toEqual(DEFAULT_APP_SETTINGS.category);
    expect(state.product.filterBar).toEqual(DEFAULT_APP_SETTINGS.product.filterBar);
  });

  it.each(['grid', ['grid'], 3])('ignores the category branch %p', (branch) => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      category: branch,
    } as unknown as AppSettingsPayload));

    expect(state.category).toEqual(DEFAULT_APP_SETTINGS.category);
  });

  it('falls back to the defaults for cleared or invalid bar settings', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: {
        addToCartBar: {
          variant: 'docked',
          quantityPicker: 'yes',
        },
      },
      cart: {
        paymentBar: { variant: null },
        coupon: { hideInput: 'yes' },
      },
    } as unknown as AppSettingsPayload));

    expect(state.product.addToCartBar).toEqual(DEFAULT_APP_SETTINGS.product.addToCartBar);
    expect(state.cart).toEqual(DEFAULT_APP_SETTINGS.cart);
  });

  it('keeps the bar defaults when a branch is not an object', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      product: { addToCartBar: 'floating' },
      cart: 'floating',
    } as unknown as AppSettingsPayload));

    expect(state.product.addToCartBar).toEqual(DEFAULT_APP_SETTINGS.product.addToCartBar);
    expect(state.cart).toEqual(DEFAULT_APP_SETTINGS.cart);
  });

  it('keeps the widget defaults when only the media margins are cleared', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      widgets: { mediaMargins: null },
    } as unknown as AppSettingsPayload));

    expect(state.widgets).toEqual(DEFAULT_APP_SETTINGS.widgets);
  });

  it('defaults the color scheme to light', () => {
    const state = appSettings(undefined, { type: '@@INIT' });

    expect(state.appearance.defaultColorSchemeMode).toBe('light');
  });

  it('stores the system color scheme', () => {
    const state = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({ appearance: { defaultColorSchemeMode: 'selectable' } })
    );

    expect(state.appearance.defaultColorSchemeMode).toBe('selectable');
  });

  it('keeps the appearance defaults when the branch is cleared', () => {
    const state = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({ appearance: null } as unknown as AppSettingsPayload)
    );

    expect(state.appearance).toEqual({ defaultColorSchemeMode: 'light' });
  });

  it('keeps the color scheme default when only the field is cleared', () => {
    const state = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({
        appearance: { defaultColorSchemeMode: null },
      } as unknown as AppSettingsPayload)
    );

    expect(state.appearance.defaultColorSchemeMode).toBe('light');
  });

  it('keeps the typography defaults when the branch is cleared', () => {
    // The preview clears a branch by sending a null. Without mapping it to undefined the slice
    // would hold null and getTypographyFontCssUrls would throw reading it.
    const state = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({ typography: null } as unknown as AppSettingsPayload)
    );

    expect(state.typography).toEqual({ variants: {} });
  });

  it('keeps the variants default when only the variants are cleared', () => {
    const state = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({ typography: { variants: null } } as unknown as AppSettingsPayload)
    );

    expect(state.typography.variants).toEqual({});
  });

  it('deep merges a partial payload over the defaults', () => {
    // The admin preview may send only the fields the merchant changed. Anything
    // omitted must keep its default so consumers never read undefined.
    const partial: AppSettingsPayload = {
      navigation: { tabBar: { variant: 'floating' } },
    };

    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

    expect(state.isHydrated).toBe(true);
    expect(state.navigation.tabBar).toEqual({
      style: 'individual',
      variant: 'floating',
      transition: DEFAULT_APP_SETTINGS.navigation.tabBar.transition,
      showLabels: DEFAULT_APP_SETTINGS.navigation.tabBar.showLabels,
      hideOnScroll: DEFAULT_APP_SETTINGS.navigation.tabBar.hideOnScroll,
      fixed: DEFAULT_APP_SETTINGS.navigation.tabBar.fixed,
      favorites: DEFAULT_APP_SETTINGS.navigation.tabBar.favorites,
    });
  });

  it('resets fields a later payload omits back to their default', () => {
    // The admin preview drops the fields of inputs its visibility conditions hide, so selecting the
    // flat card style stops sending a shadow size. The elevation of the previous payload must not
    // survive that, or the preview keeps drawing a shadow on a flat card.
    const withShadow = appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({
        cards: { shadow: { size: 'strong' } },
      })
    );

    expect(withShadow.cards.shadow.size).toBe('strong');

    const withoutShadow = appSettings(
      withShadow,
      receiveAppSettings({ cards: {} })
    );

    expect(withoutShadow.cards.shadow.size)
      .toBe(DEFAULT_APP_SETTINGS.cards.shadow.size);
  });

  describe('images', () => {
    it('keeps the default of a cleared or invalid category image ratio side', () => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        images: {
          category: {
            ratio: {
              width: 3,
              height: null,
            },
          },
        },
      } as unknown as AppSettingsPayload));

      expect(state.images.category.ratio).toEqual({
        width: 3,
        height: 1,
      });
    });

    it('deep merges a partial images payload', () => {
      const partial = {
        images: {
          product: {
            ratio: {
              width: 4,
              height: 5,
            },
          },
        },
      } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.product.ratio).toEqual({
        width: 4,
        height: 5,
      });
      expect(state.images.fillColor).toBe(DEFAULT_APP_SETTINGS.images.fillColor);
    });

    it('applies an incoming quality', () => {
      const partial = { images: { quality: 40 } } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.quality).toBe(40);
    });

    it('keeps the default quality when the payload omits it', () => {
      const partial = { images: { fillColor: 'white' } } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.quality).toBe(DEFAULT_APP_SETTINGS.images.quality);
    });

    it.each([
      ['an empty string', '', DEFAULT_APP_SETTINGS.images.quality],
      ['not a number', 'abc', DEFAULT_APP_SETTINGS.images.quality],
      ['above the range', 1000, 100],
      ['below the range', 0, 1],
    ])('sanitizes a quality that is %s', (_, quality, expected) => {
      // The admin dispatches on every keystroke, so half typed values reach the reducer and would
      // otherwise end up in an image service url.
      const partial = { images: { quality } } as unknown as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.quality).toBe(expected);
    });

    it('converts an incoming fill color into the image service format', () => {
      // The value reaches the store exactly as the source sent it - any CSS color - and is
      // converted here, so everything reading the slice gets a wire ready value.
      const partial = { images: { fillColor: 'rgb(255, 84, 0)' } } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.fillColor).toBe('FF5400');
    });

    it('leaves the default fill color alone when the payload omits images', () => {
      const partial = { navigation: { tabBar: { variant: 'floating' } } } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.fillColor).toBe(DEFAULT_APP_SETTINGS.images.fillColor);
    });

    it('falls back to the default when the fill color cannot be parsed', () => {
      const partial = { images: { fillColor: 'not-a-color' } } as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.fillColor).toBe('FFFFFF');
      expect(logger.warn).toHaveBeenCalled();
    });

    it.each([
      ['an empty string', ''],
      ['null', null],
    ])('falls back to the default when the fill color is %s', (_, fillColor) => {
      // merge overwrites with these, unlike undefined, so they reach the slice and would produce a
      // malformed "fill=" parameter if they were not converted.
      const partial = { images: { fillColor } } as unknown as AppSettings;

      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));

      expect(state.images.fillColor).toBe('FFFFFF');
    });

    // The admin preview dispatches repeatedly, so a reset arrives on top of whatever the merchant
    // configured before it - and a merge on its own would only add to that.
    it.each([
      ['the whole branch', { images: null }],
      ['the product branch', { images: { product: null } }],
    ])('drops earlier configuration when a source clears %s', (_, partial) => {
      const configured = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        images: {
          quality: 40,
          product: {
            ratio: {
              width: 4,
              height: 5,
            },
            pdp: {
              ratio: {
                width: 1,
                height: 2,
              },
            },
          },
        },
      } as AppSettings));

      const state = appSettings(configured, receiveAppSettings(partial as unknown as AppSettings));

      expect(state.images.product).toEqual(DEFAULT_APP_SETTINGS.images.product);
      expect(state.images.product.pdp).toBeUndefined();
    });

    it.each([
      ['the whole branch', { images: null }],
      ['the product branch', { images: { product: null } }],
    ])('restores the defaults when a source clears %s', (_, partial) => {
      const state = appSettings(
        DEFAULT_APP_SETTINGS,
        receiveAppSettings(partial as unknown as AppSettings)
      );

      expect(state.images).toEqual(DEFAULT_APP_SETTINGS.images);
      expect(state.isHydrated).toBe(true);
    });

    // The substituted branch is read from the defaults constant, so a later payload writing into
    // it must not reach back and change them.
    it('leaves the defaults untouched after restoring a cleared branch', () => {
      const restored = appSettings(
        DEFAULT_APP_SETTINGS,
        receiveAppSettings({ images: { product: null } } as unknown as AppSettings)
      );

      appSettings(restored, receiveAppSettings({
        images: {
          product: {
            ratio: {
              width: 4,
              height: 5,
            },
          },
        },
      } as AppSettings));

      expect(DEFAULT_APP_SETTINGS.images.product.ratio).toEqual({
        width: 1,
        height: 1,
      });
    });

    it('is idempotent across repeated hydrations', () => {
      // The admin preview bridge dispatches on every edit, so an already converted value gets fed
      // back through the reducer.
      const partial = { images: { fillColor: 'white' } } as AppSettings;

      const once = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings(partial));
      const twice = appSettings(once, receiveAppSettings({} as AppSettings));

      expect(once.images.fillColor).toBe('FFFFFF');
      expect(twice.images.fillColor).toBe('FFFFFF');
    });
  });

  it('does not mutate the shared defaults constant', () => {
    appSettings(
      DEFAULT_APP_SETTINGS,
      receiveAppSettings({ navigation: { tabBar: { variant: 'floating' } } })
    );

    expect(DEFAULT_APP_SETTINGS.navigation.tabBar.variant).toBe('fixed');
    expect(DEFAULT_APP_SETTINGS.isHydrated).toBe(false);
  });

  it('falls back to the defaults for cleared navigation fields', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      navigation: {
        appBar: {
          variant: null,
          showLogo: null,
          logoPosition: 'right',
          buttons: {
            left1: null,
            right1: {
              action: 'cart',
              icon: null,
              link: null,
            },
          },
          floating: null,
        },
        tabBar: {
          variant: null,
          fixed: null,
        },
      },
      search: {
        persistentBar: {
          home: false,
          hideOnScroll: null,
        },
      },
    } as unknown as AppSettings));

    const { appBar, tabBar } = state.navigation;
    const { search } = state;
    expect(appBar.variant).toBe('fixed');
    expect(appBar.showLogo).toBe(true);
    expect(appBar.logoPosition).toBe('right');
    expect(appBar.buttons.left1).toEqual(DEFAULT_APP_SETTINGS.navigation.appBar.buttons.left1);
    expect(appBar.buttons.right1).toEqual({
      action: 'cart',
      icon: '',
      link: '',
    });
    expect(appBar.floating).toEqual(DEFAULT_APP_SETTINGS.navigation.appBar.floating);
    expect(search.persistentBar.home).toBe(false);
    expect(search.persistentBar.hideOnScroll).toBe(true);
    expect(tabBar.variant).toBe('fixed');
    expect(tabBar.fixed).toEqual(DEFAULT_APP_SETTINGS.navigation.tabBar.fixed);
  });

  it('ignores a second button on the left', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      navigation: {
        appBar: {
          buttons: {
            left1: {
              action: 'more',
              icon: '',
              link: '',
            },
            left2: {
              action: 'cart',
              icon: '',
              link: '',
            },
          },
        },
      },
    } as unknown as AppSettings));

    const { buttons } = state.navigation.appBar;
    expect(Object.keys(buttons)).toEqual(['left1', 'right1', 'right2']);
    expect(buttons.left1.action).toBe('more');
  });

  it('falls back to the defaults for invalid navigation values', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      navigation: {
        appBar: {
          variant: 'FLOATING',
          showLogo: 'false',
          logoPosition: 'top',
          buttons: {
            left1: 'cart',
            left3: { action: 'cart' },
            right1: {
              action: 'link',
              icon: 5,
              link: 42,
            },
          },
          floating: {
            scrollBehavior: 'foo',
            home: 'false',
            product: 0,
          },
        },
      },
      search: {
        persistentBar: {
          home: 'false',
          hideOnScroll: 'false',
        },
        showScannerIcon: 'no',
      },
    } as unknown as AppSettings));

    const { appBar } = state.navigation;
    const { search } = state;
    expect(appBar.variant).toBe('fixed');
    expect(appBar.showLogo).toBe(true);
    expect(appBar.logoPosition).toBe('center');
    expect(appBar.buttons).toEqual({
      ...DEFAULT_APP_SETTINGS.navigation.appBar.buttons,
      right1: {
        action: 'link',
        icon: '',
        link: '',
      },
    });
    expect(appBar.floating).toEqual({
      scrollBehavior: 'revealBar',
      home: true,
      product: true,
    });
    expect(search).toEqual(DEFAULT_APP_SETTINGS.search);
  });

  it('falls back to revealing the bar for the removed floating buttons behavior', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      navigation: {
        appBar: {
          floating: { scrollBehavior: 'floatingButtons' },
        },
      },
    } as unknown as AppSettings));

    expect(state.navigation.appBar.floating.scrollBehavior).toBe('revealBar');
  });

  it.each([['a string', 'floating'], ['an array', []]])(
    'falls back to the default navigation for %s',
    (_, navigation) => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        navigation,
      } as unknown as AppSettings));

      expect(state.navigation).toEqual(DEFAULT_APP_SETTINGS.navigation);
    }
  );

  it('falls back to the default navigation for a cleared branch', () => {
    const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
      navigation: null,
    } as unknown as AppSettings));

    expect(state.navigation).toEqual(DEFAULT_APP_SETTINGS.navigation);
  });

  describe('tab bar items', () => {
    const cart = {
      action: 'cart',
      icon: '',
      link: '',
    };
    const home = {
      action: 'home',
      icon: 'heart',
      link: '',
    };

    /**
     * Receives a payload with the given tab bar items.
     * @param items The incoming tab bar items.
     * @param state The state to start from.
     * @returns The stored tab bar items.
     */
    const receiveItems = (items: unknown, state = DEFAULT_APP_SETTINGS) => appSettings(
      state,
      receiveAppSettings({ navigation: { tabBar: { items } } } as unknown as AppSettings)
    ).navigation.tabBar.items;

    it('has no default list', () => {
      expect(DEFAULT_APP_SETTINGS.navigation.tabBar.items).toBeUndefined();
      expect(appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({})).navigation.tabBar.items)
        .toBeUndefined();
    });

    it('keeps the configured items in their order', () => {
      expect(receiveItems([cart, home])).toEqual([cart, home]);
    });

    it('keeps an empty list', () => {
      expect(receiveItems([])).toEqual([]);
    });

    it.each([null, 'cart', { 0: cart }, 3])('falls back to the default list for %j', (items) => {
      expect(receiveItems(items)).toBeUndefined();
    });

    it('drops entries without an action', () => {
      expect(receiveItems([
        null,
        'cart',
        [cart],
        {
          icon: 'cart',
          link: '',
        },
        {
          action: '',
          icon: '',
          link: '',
        },
        {
          action: 42,
          icon: '',
          link: '',
        },
        home,
      ])).toEqual([home]);
    });

    it('drops unknown fields and replaces invalid icons and links', () => {
      expect(receiveItems([
        {
          action: '@shopgate/customer-card/card',
          label: 'Card',
        },
        {
          action: 'link',
          icon: null,
          link: 42,
        },
      ])).toEqual([
        {
          action: '@shopgate/customer-card/card',
          icon: '',
          link: '',
        },
        {
          action: 'link',
          icon: '',
          link: '',
        },
      ]);
    });

    it('replaces a longer list of an earlier payload', () => {
      const first = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        navigation: { tabBar: { items: [home, cart, home] } },
      }));

      expect(receiveItems([cart], first)).toEqual([cart]);
    });

    it('drops the list when a later payload omits it', () => {
      const first = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        navigation: { tabBar: { items: [cart] } },
      }));

      expect(appSettings(first, receiveAppSettings({})).navigation.tabBar.items).toBeUndefined();
    });
  });

  describe('icons', () => {
    it('defaults to no icon overrides', () => {
      expect(DEFAULT_APP_SETTINGS.icons).toEqual({});
    });

    it('keeps valid overrides and drops invalid fields and entries', () => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        icons: {
          cart: {
            svg: '<svg><path d="M1 1"/></svg>',
            keepColors: 'yes',
          },
          heart: { svg: '' },
          home: { keepColors: true },
          star: 'not an override',
          tick: null,
        },
      } as unknown as AppSettings));

      expect(state.icons).toEqual({
        cart: {
          svg: '<svg><path d="M1 1"/></svg>',
          keepColors: false,
        },
      });
    });

    it('keeps the scale of an override and drops one that is no number', () => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        icons: {
          cart: {
            svg: '<svg/>',
            scale: 0.9,
          },
          heart: {
            svg: '<svg/>',
            scale: 'big',
          },
        },
      } as unknown as AppSettings));

      expect(state.icons).toEqual({
        cart: {
          svg: '<svg/>',
          keepColors: false,
          scale: 0.9,
        },
        heart: {
          svg: '<svg/>',
          keepColors: false,
        },
      });
    });

    it('keeps a positive line width of an override and drops invalid ones', () => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        icons: {
          cart: {
            svg: '<svg/>',
            strokeWidth: 1.5,
          },
          heart: {
            svg: '<svg/>',
            strokeWidth: -1,
          },
          home: {
            svg: '<svg/>',
            strokeWidth: 'thin',
          },
          share: {
            svg: '<svg/>',
            strokeWidth: Number.NaN,
          },
        },
      } as unknown as AppSettings));

      expect(state.icons).toEqual({
        cart: {
          svg: '<svg/>',
          keepColors: false,
          strokeWidth: 1.5,
        },
        heart: {
          svg: '<svg/>',
          keepColors: false,
        },
        home: {
          svg: '<svg/>',
          keepColors: false,
        },
        share: {
          svg: '<svg/>',
          keepColors: false,
        },
      });
    });

    it('drops an override a later payload omits', () => {
      const first = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        icons: { cart: { svg: '<svg/>' } },
      }));
      const second = appSettings(first, receiveAppSettings({}));

      expect(second.icons).toEqual({});
    });

    it.each([null, 'icons', ['<svg/>']])('falls back to no overrides for %j', (icons) => {
      const state = appSettings(DEFAULT_APP_SETTINGS, receiveAppSettings({
        icons,
      } as unknown as AppSettings));

      expect(state.icons).toEqual({});
    });
  });
});
