import {
  isNil, isPlainObject, mapValues, merge, omitBy, pickBy,
} from 'lodash';
import type { IconOverride, IconOverrides } from '@shopgate/engage/icons/types';
import { pickIconOptions } from '@shopgate/engage/icons/helpers/iconOptions';
import type { Reducer, UnknownAction } from 'redux';
import type {
  AppBarButtonSlot,
  AppBarSettings,
  AppSettingsSlice,
  CartPaymentBarSettings,
  CategorySettings,
  NavigationActionSettings,
  PerScreenSize,
  ProductActionButtonsSettings,
  ProductAddToCartBarSettings,
  ProductGallerySettings,
  ProductVariantSelectorSettings,
  WidgetMarginSettings,
} from '../types/appSettings';
import type { ReceiveAppSettingsAction } from '../action-creators/appSettings';
import {
  DEFAULT_SHOW_REVIEWS,
  DEFAULT_SHOW_WRITE_REVIEW,
  PRODUCT_GALLERY_PAGINATIONS,
  RECEIVE_APP_SETTINGS,
} from '../constants/appSettings';
import {
  DEFAULT_IMAGE_FILL_COLOR,
  DEFAULT_IMAGE_FILL_TRANSPARENT,
  DEFAULT_IMAGE_QUALITY,
  DEFAULT_SHOW_INNER_SHADOW,
} from '../constants/imageSettings';
// Deliberately not exported from the "helpers" barrel - they normalize values on their way into
// the slice, which is nothing a consumer of the settings needs.
import { pickValidSettings } from '../helpers/pickValidSettings';
import { toImageQuality } from '../helpers/toImageQuality';
import { toThumborColor } from '../helpers/toThumborColor';

type AppSettingsAction = ReceiveAppSettingsAction | UnknownAction;

const isReceiveAppSettingsAction = (
  action: AppSettingsAction
): action is ReceiveAppSettingsAction => (
  action.type === RECEIVE_APP_SETTINGS && 'settings' in action
);

const VARIANT_SELECTOR_OPTIONS: {
  [K in keyof ProductVariantSelectorSettings]?: readonly ProductVariantSelectorSettings[K][]
} = {
  type: ['dropdown', 'chips'],
  swatchSource: ['variantImage', 'property'],
  swatchShape: ['round', 'square'],
  chipsLayout: ['wrap', 'scroll'],
  soldOut: ['strike', 'hide', 'none'],
};

const SCREEN_SIZE_NUMBERS: Required<PerScreenSize> = {
  small: 0,
  medium: 0,
  large: 0,
};

const CATEGORY_OPTIONS: {
  [K in keyof CategorySettings]?: readonly CategorySettings[K][]
} = {
  layout: ['list', 'grid'],
};

const ACTION_BUTTON_OPTIONS: {
  [K in keyof ProductActionButtonsSettings]?: readonly ProductActionButtonsSettings[K][]
} = {
  position: ['topRight', 'bottomRight'],
  addToCart: ['hidden', 'actionButton', 'button'],
  direction: ['horizontal', 'vertical'],
};

const GALLERY_OPTIONS: {
  [K in keyof ProductGallerySettings]?: readonly ProductGallerySettings[K][]
} = {
  pagination: PRODUCT_GALLERY_PAGINATIONS,
};

const ADD_TO_CART_BAR_OPTIONS: {
  [K in keyof ProductAddToCartBarSettings]?: readonly ProductAddToCartBarSettings[K][]
} = {
  variant: ['fixed', 'floating'],
};

const PAYMENT_BAR_OPTIONS: {
  [K in keyof CartPaymentBarSettings]?: readonly CartPaymentBarSettings[K][]
} = {
  variant: ['fixed', 'floating'],
};

const APP_BAR_OPTIONS: {
  [K in keyof AppBarSettings]?: readonly AppBarSettings[K][]
} = {
  variant: ['fixed', 'floating'],
  logoPosition: ['left', 'center', 'right'],
};

const APP_BAR_MODERN_OPTIONS: {
  [K in keyof AppBarSettings['floating']]?: readonly AppBarSettings['floating'][K][]
} = {
  scrollBehavior: ['revealBar', 'scrollAway'],
};

/**
 * Keeps the icon overrides that have svg markup and drops invalid fields.
 * @param icons The incoming icon overrides.
 * @returns The valid overrides, or undefined when the branch is no object.
 */
const pickValidIconOverrides = (icons: unknown): IconOverrides | undefined => {
  if (!isPlainObject(icons)) {
    return undefined;
  }

  const overrides = mapValues(icons as Record<string, unknown>, (icon) => {
    if (!isPlainObject(icon)) {
      return null;
    }

    const override = icon as Partial<IconOverride>;

    return typeof override.svg === 'string'
      ? {
        svg: override.svg,
        ...pickIconOptions(override),
      }
      : null;
  });

  return pickBy(overrides, icon => !!icon?.svg?.trim()) as IconOverrides;
};

/**
 * Keeps the tab bar items that name an action and reduces each to its known fields.
 * @param items The incoming tab bar items.
 * @returns The valid items, or undefined when the value is no array.
 */
const pickValidTabBarItems = (items: unknown): NavigationActionSettings[] | undefined => {
  if (!Array.isArray(items)) {
    return undefined;
  }

  return items
    .filter((item): item is Record<string, unknown> => (
      isPlainObject(item) && typeof item.action === 'string' && item.action !== ''
    ))
    .map(({ action, icon, link }) => ({
      action: action as string,
      icon: typeof icon === 'string' ? icon : '',
      link: typeof link === 'string' ? link : '',
    }));
};

/**
 * Maps incoming widget margins side by side, because the admin clears a single margin with a null
 * just like it clears a whole branch with one.
 * @param margins The incoming margins.
 * @returns The margins with cleared sides left out, or undefined for a cleared branch.
 */
const toMarginSettings = (
  margins: Partial<Record<keyof WidgetMarginSettings, number | null>> | null | undefined
): Partial<WidgetMarginSettings> | undefined => (!margins ? undefined : {
  top: margins.top ?? undefined,
  bottom: margins.bottom ?? undefined,
  left: margins.left ?? undefined,
  right: margins.right ?? undefined,
});

/**
 * The built-in default app settings. Used as the reducer's initial state and as
 * a safe fallback for selectors when the slice is not present in the store yet.
 */
export const DEFAULT_APP_SETTINGS: AppSettingsSlice = {
  isHydrated: false,
  navigation: {
    appBar: {
      variant: 'fixed',
      showLogo: true,
      logoPosition: 'center',
      buttons: {
        left1: {
          action: 'none',
          icon: '',
          link: '',
        },
        right1: {
          action: 'none',
          icon: '',
          link: '',
        },
        right2: {
          action: 'none',
          icon: '',
          link: '',
        },
      },
      floating: {
        scrollBehavior: 'revealBar',
        home: true,
        product: true,
      },
    },
    tabBar: {
      style: 'individual',
      variant: 'fixed',
      showLabels: true,
      hideOnScroll: false,
      transition: 'fade',
      fixed: {
        borderEnabled: true,
      },
      favorites: {
        showCounter: true,
      },
    },
    moreMenu: {
      showAppSettings: false,
    },
  },
  product: {
    grid: {
      columns: {
        small: 2,
        medium: 3,
        large: 4,
      },
    },
    slider: {
      slidesPerView: {
        small: 2.3,
        medium: 3.3,
        large: 4.3,
      },
    },
    rating: {
      showEmptyStars: false,
      showReviews: DEFAULT_SHOW_REVIEWS,
      showWriteReview: DEFAULT_SHOW_WRITE_REVIEW,
    },
    manufacturer: {
      showOnProductPage: true,
    },
    discountBadge: {
      showOnProductPage: true,
    },
    card: {
      productName: { maxLines: 3 },
    },
    tile: {
      productName: { maxLines: 3 },
    },
    variantSelector: {
      type: 'dropdown',
      swatchesEnabled: false,
      swatchCharacteristics: 'Farbe, Color',
      swatchSource: 'variantImage',
      swatchShape: 'round',
      swatchImageZoom: 100,
      swatchProperty: '',
      chipsLayout: 'wrap',
      preselect: false,
      soldOut: 'strike',
    },
    actionButtons: {
      position: 'bottomRight',
      addToCart: 'hidden',
      direction: 'horizontal',
      showShareButton: true,
    },
    filterBar: {
      showSubcategoryChips: false,
      showOnParentCategories: false,
      hideOnScroll: true,
    },
    gallery: {
      pagination: 'bullets',
      thumbnails: false,
    },
    addToCartBar: {
      variant: 'fixed',
      quantityPicker: false,
    },
    recentlyViewed: {
      show: true,
    },
  },
  category: {
    layout: 'list',
    grid: {
      columns: {
        small: 2,
        medium: 3,
        large: 4,
      },
    },
    showImages: false,
    showAllProducts: false,
  },
  search: {
    persistentBar: {
      home: true,
      category: true,
      search: true,
      product: false,
      page: false,
      favorites: false,
      hideOnScroll: true,
    },
    showScannerIcon: true,
    recentlyViewed: {
      show: true,
    },
  },
  cart: {
    paymentBar: {
      variant: 'fixed',
    },
    coupon: {
      hideInput: false,
    },
    freeShippingBar: {
      show: false,
      threshold: 0,
    },
    recentlyViewed: {
      show: true,
    },
  },
  favorites: {
    recentlyViewed: {
      show: true,
    },
  },
  cards: {
    style: 'shadow',
    shadow: { size: 'medium' },
  },
  typography: {
    variants: {},
  },
  appearance: {
    defaultColorSchemeMode: 'light',
  },
  widgets: {
    mediaMargins: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    buttonMargins: {
      top: 16,
      bottom: 16,
      left: 0,
      right: 0,
    },
  },
  icons: {},
  images: {
    quality: DEFAULT_IMAGE_QUALITY,
    // Already in the image service's format, so the unhydrated path needs no conversion.
    fillColor: DEFAULT_IMAGE_FILL_COLOR,
    fillTransparent: DEFAULT_IMAGE_FILL_TRANSPARENT,
    product: {
      ratio: {
        width: 1,
        height: 1,
      },
      showInnerShadow: DEFAULT_SHOW_INNER_SHADOW,
    },
    category: {
      ratio: {
        width: 1,
        height: 1,
      },
    },
  },
};

const DEFAULT_APP_BAR = DEFAULT_APP_SETTINGS.navigation.appBar;

/**
 * Stores the app settings.
 * @param state The current state.
 * @param action The action object.
 * @returns The new state.
 */
const appSettings: Reducer<AppSettingsSlice, AppSettingsAction> = (
  state,
  action = { type: '' }
) => {
  if (isReceiveAppSettingsAction(action)) {
    const {
      images, typography, appearance, widgets, product, category, cart, favorites, navigation,
      search, icons,
    } = action.settings ?? {};
    const { mediaMargins, buttonMargins } = widgets ?? {};

    // Merged over the defaults rather than over the current state, so a field an incoming payload
    // omits falls back to its default instead of keeping the value of an earlier one. The admin
    // preview needs that: it stops sending a shadow size once the card style isn't `shadow`, and it
    // clears a whole branch by sending a null.
    const nextState: AppSettingsSlice = merge({}, DEFAULT_APP_SETTINGS, {
      ...action.settings,
      // A cleared branch is mapped to undefined, which merge skips, so the defaults it started from
      // stay in place. A null would be written into the slice like any other value.
      images: images === null ? undefined : {
        ...images,
        product: images?.product ?? undefined,
        category: {
          ratio: pickValidSettings(
            images?.category?.ratio,
            DEFAULT_APP_SETTINGS.images.category.ratio
          ),
        },
      },
      typography: typography === null ? undefined : {
        ...typography,
        variants: typography?.variants ?? undefined,
      },
      appearance: appearance === null ? undefined : {
        ...appearance,
        defaultColorSchemeMode: appearance?.defaultColorSchemeMode ?? undefined,
      },
      navigation: !isPlainObject(navigation) ? undefined : {
        ...navigation,
        appBar: !isPlainObject(navigation?.appBar) ? undefined : {
          ...pickValidSettings(navigation?.appBar, {
            variant: DEFAULT_APP_BAR.variant,
            showLogo: DEFAULT_APP_BAR.showLogo,
            logoPosition: DEFAULT_APP_BAR.logoPosition,
          }, APP_BAR_OPTIONS),
          buttons: !isPlainObject(navigation?.appBar?.buttons)
            ? undefined
            : mapValues(DEFAULT_APP_BAR.buttons, (defaults, slot) => pickValidSettings(
              navigation?.appBar?.buttons?.[slot as AppBarButtonSlot],
              defaults
            )),
          floating: pickValidSettings(
            navigation?.appBar?.floating,
            DEFAULT_APP_BAR.floating,
            APP_BAR_MODERN_OPTIONS
          ),
        },
        tabBar: navigation?.tabBar ? {
          ...omitBy(navigation.tabBar, isNil),
          fixed: navigation.tabBar.fixed ? omitBy(navigation.tabBar.fixed, isNil) : undefined,
          favorites: navigation.tabBar.favorites
            ? omitBy(navigation.tabBar.favorites, isNil)
            : undefined,
        } : undefined,
        moreMenu: pickValidSettings(
          navigation?.moreMenu,
          DEFAULT_APP_SETTINGS.navigation.moreMenu
        ),
      },
      product: product === null ? undefined : {
        ...product,
        rating: pickValidSettings(product?.rating, DEFAULT_APP_SETTINGS.product.rating),
        variantSelector: pickValidSettings(
          product?.variantSelector,
          DEFAULT_APP_SETTINGS.product.variantSelector,
          VARIANT_SELECTOR_OPTIONS
        ),
        actionButtons: pickValidSettings(
          product?.actionButtons,
          DEFAULT_APP_SETTINGS.product.actionButtons,
          ACTION_BUTTON_OPTIONS
        ),
        manufacturer: pickValidSettings(
          product?.manufacturer,
          DEFAULT_APP_SETTINGS.product.manufacturer
        ),
        discountBadge: pickValidSettings(
          product?.discountBadge,
          DEFAULT_APP_SETTINGS.product.discountBadge
        ),
        filterBar: pickValidSettings(
          product?.filterBar,
          DEFAULT_APP_SETTINGS.product.filterBar
        ),
        gallery: pickValidSettings(
          product?.gallery,
          DEFAULT_APP_SETTINGS.product.gallery,
          GALLERY_OPTIONS
        ),
        addToCartBar: pickValidSettings(
          product?.addToCartBar,
          DEFAULT_APP_SETTINGS.product.addToCartBar,
          ADD_TO_CART_BAR_OPTIONS
        ),
        recentlyViewed: pickValidSettings(
          product?.recentlyViewed,
          DEFAULT_APP_SETTINGS.product.recentlyViewed
        ),
      },
      category: category === null ? undefined : {
        ...pickValidSettings(category, DEFAULT_APP_SETTINGS.category, CATEGORY_OPTIONS),
        grid: {
          columns: pickValidSettings(category?.grid?.columns, SCREEN_SIZE_NUMBERS),
        },
      },
      search: !isPlainObject(search) ? undefined : {
        ...pickValidSettings(search, {
          showScannerIcon: DEFAULT_APP_SETTINGS.search.showScannerIcon,
        }),
        persistentBar: pickValidSettings(
          search?.persistentBar,
          DEFAULT_APP_SETTINGS.search.persistentBar
        ),
        recentlyViewed: pickValidSettings(
          search?.recentlyViewed,
          DEFAULT_APP_SETTINGS.search.recentlyViewed
        ),
      },
      cart: !isPlainObject(cart) ? undefined : {
        ...cart,
        paymentBar: pickValidSettings(
          cart?.paymentBar,
          DEFAULT_APP_SETTINGS.cart.paymentBar,
          PAYMENT_BAR_OPTIONS
        ),
        coupon: pickValidSettings(cart?.coupon, DEFAULT_APP_SETTINGS.cart.coupon),
        freeShippingBar: pickValidSettings(
          cart?.freeShippingBar,
          DEFAULT_APP_SETTINGS.cart.freeShippingBar
        ),
        recentlyViewed: pickValidSettings(
          cart?.recentlyViewed,
          DEFAULT_APP_SETTINGS.cart.recentlyViewed
        ),
      },
      favorites: !isPlainObject(favorites) ? undefined : {
        recentlyViewed: pickValidSettings(
          favorites?.recentlyViewed,
          DEFAULT_APP_SETTINGS.favorites.recentlyViewed
        ),
      },
      widgets: widgets === null ? undefined : {
        ...widgets,
        mediaMargins: toMarginSettings(mediaMargins),
        buttonMargins: toMarginSettings(buttonMargins),
      },
      icons: pickValidIconOverrides(icons),
    }, { isHydrated: true });

    // Converted on the way in, so the slice holds wire ready values and every image url does not
    // pay for it. Unconditional, because an empty string or a null reaches here like any other
    // value - both converters are idempotent.
    nextState.images.fillColor = toThumborColor(nextState.images.fillColor);
    nextState.images.quality = toImageQuality(nextState.images.quality);

    nextState.navigation.tabBar.items = pickValidTabBarItems(navigation?.tabBar?.items);

    return nextState;
  }

  return state ?? DEFAULT_APP_SETTINGS;
};

export default appSettings;
