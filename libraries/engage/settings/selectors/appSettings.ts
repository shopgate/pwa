import { createSelector } from 'reselect';
import { COLOR_SCHEME_SELECTABLE } from '../types/appSettings';
import type {
  AppSettingsSlice, AppSettingsState, ColorSchemeMode, WidgetSettings,
} from '../types/appSettings';
import { DEFAULT_APP_SETTINGS } from '../reducers/appSettings';

/**
 * Retrieves the appSettings state from the store. Falls back to the built-in
 * defaults when the slice is not present in the store yet.
 * @param state The current application state.
 * @returns The appSettings state.
 */
export const getAppSettingsState = (state: AppSettingsState): AppSettingsSlice =>
  state?.settings?.appSettings ?? DEFAULT_APP_SETTINGS;

/**
 * Selects whether the app settings have been hydrated from a source
 * (admin sync / jsonp). While `false` the values are the built-in defaults,
 * so consumers should not rely on them and can fall back to the legacy
 * settings system.
 */
export const getAreAppSettingsHydrated = createSelector(
  getAppSettingsState,
  appSettings => appSettings.isHydrated
);

/**
 * Selects the tab bar settings.
 */
export const getTabBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.navigation.tabBar
);

/**
 * Selects the configured tab bar items. Undefined when the merchant kept the app's default list.
 */
export const getTabBarItems = createSelector(
  getAppSettingsState,
  appSettings => appSettings.navigation.tabBar.items
);

/**
 * Selects the header settings.
 */
export const getAppBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.navigation.appBar
);

/**
 * Selects whether the merchant switched the app settings page on.
 */
export const getShowAppSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.navigation.moreMenu.showAppSettings
);

/**
 * Selects the page types that show the search bar below the header.
 */
export const getPersistentSearchBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.search.persistentBar
);

/**
 * Selects whether the search field offers the scanner.
 */
export const getShowSearchScannerIcon = createSelector(
  getAppSettingsState,
  appSettings => appSettings.search.showScannerIcon
);

/**
 * Selects the ProductGrid columns setting (keyed by breakpoint).
 */
export const getProductGridColumns = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.grid.columns
);

/**
 * Selects the ProductSlider slidesPerView setting (keyed by breakpoint).
 */
export const getProductSliderSlidesPerView = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.slider.slidesPerView
);

/**
 * Selects whether ratings, reviews and the entry points to the review pages are shown.
 */
export const getShowReviews = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.rating.showReviews
);

/**
 * Selects whether the app offers to write a review.
 */
export const getShowWriteReview = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.rating.showWriteReview
);

/**
 * Selects whether the favorites tab bar icon shows the number of favorites within its badge.
 */
export const getShowFavoritesCounter = createSelector(
  getAppSettingsState,
  appSettings => appSettings.navigation.tabBar.favorites.showCounter
);

/**
 * Selects whether rating stars are also shown for products without a rating.
 */
export const getShowEmptyRatingStars = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.rating.showEmptyStars
);

/**
 * Selects whether the product page shows the manufacturer.
 */
export const getShowManufacturerOnProductPage = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.manufacturer.showOnProductPage
);

/**
 * Selects whether the product page shows the discount badge.
 */
export const getShowDiscountBadgeOnProductPage = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.discountBadge.showOnProductPage
);

/**
 * Selects the action buttons of product tiles and of the product page.
 */
export const getProductActionButtons = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.actionButtons
);

/**
 * Selects the settings of the bar with sort and filter.
 */
export const getProductFilterBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.filterBar
);

/**
 * Selects the aspect ratio of category images in the category list, grid and chips.
 */
export const getCategoryImageRatio = createSelector(
  getAppSettingsState,
  appSettings => appSettings.images.category.ratio
);

/**
 * Selects how categories are presented.
 */
export const getCategorySettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.category
);

/**
 * Selects the settings of the image gallery of the product page.
 */
export const getProductGallerySettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.gallery
);

/**
 * Selects the add to cart bar settings of the product page.
 */
export const getProductAddToCartBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.addToCartBar
);

/**
 * Selects the payment bar settings of the cart.
 */
export const getCartPaymentBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.cart.paymentBar
);

/**
 * Selects whether the cart shows a note instead of the coupon input.
 */
export const getHideCartCouponInput = createSelector(
  getAppSettingsState,
  appSettings => appSettings.cart.coupon.hideInput
);

/**
 * Selects the free shipping bar settings of the cart.
 */
export const getCartFreeShippingBarSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.cart.freeShippingBar
);

/**
 * Selects whether each place of the app shows the recently viewed products.
 */
export const getShowRecentlyViewedProducts = createSelector(
  getAppSettingsState,
  ({
    cart, favorites, search, product,
  }) => ({
    cart: cart.recentlyViewed.show,
    favorites: favorites.recentlyViewed.show,
    search: search.recentlyViewed.show,
    product: product.recentlyViewed.show,
  })
);

/**
 * Selects the variant selector settings.
 */
export const getVariantSelectorSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.variantSelector
);

/**
 * Selects the image settings.
 */
export const getImageSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.images
);

/**
 * Selects the max number of lines a product card name is clamped to.
 */
export const getProductCardNameMaxLines = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.card.productName.maxLines
);

/**
 * Selects the max number of lines a product tile name is clamped to.
 */
export const getProductTileNameMaxLines = createSelector(
  getAppSettingsState,
  appSettings => appSettings.product.tile.productName.maxLines
);

/**
 * Selects the themed card settings (style and shadow size).
 */
export const getCardSettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.cards
);

/**
 * Selects the effective card shadow size. `none` unless the shadow style is selected.
 */
export const getCardShadowSize = createSelector(
  getCardSettings,
  cards => (cards.style === 'shadow' ? cards.shadow.size : 'none')
);

/**
 * Selects the margins that are applied around media widgets.
 */
export const getWidgetMediaMargins = createSelector(
  getAppSettingsState,
  appSettings => appSettings.widgets?.mediaMargins ?? DEFAULT_APP_SETTINGS.widgets.mediaMargins
);

/**
 * Selects the margins that are applied around button widgets.
 */
export const getWidgetButtonMargins = createSelector(
  getAppSettingsState,
  appSettings => appSettings.widgets?.buttonMargins ?? DEFAULT_APP_SETTINGS.widgets.buttonMargins
);

/**
 * Selects all default widget margins, keyed by the widget setting that holds them.
 */
export const getWidgetDefaultMargins = createSelector(
  getWidgetMediaMargins,
  getWidgetButtonMargins,
  (mediaMargins, buttonMargins): WidgetSettings => ({
    mediaMargins,
    buttonMargins,
  })
);

/**
 * Selects the raw appearance setting: a binding color scheme, or `selectable`.
 */
const getConfiguredColorSchemeMode = createSelector(
  getAppSettingsState,
  appSettings => appSettings.appearance?.defaultColorSchemeMode
    ?? DEFAULT_APP_SETTINGS.appearance.defaultColorSchemeMode
);

/**
 * Selects the color scheme mode that applies while the visitor has no own preference stored. A
 * mode rather than a scheme name, since it can also ask to follow the operating system: a
 * `selectable` setting starts there, so the theme layer only ever sees its own vocabulary.
 */
export const getDefaultColorSchemeMode = createSelector(
  getConfiguredColorSchemeMode,
  (configured): ColorSchemeMode =>
    (configured === COLOR_SCHEME_SELECTABLE ? 'system' : configured)
);

/**
 * Selects whether visitors may pick a color scheme themselves. False while a binding `light` or
 * `dark` is configured, in which case a stored pick of theirs does not apply.
 */
export const getCanSelectColorScheme = createSelector(
  getConfiguredColorSchemeMode,
  configured => configured === COLOR_SCHEME_SELECTABLE
);

/**
 * Selects the typography settings.
 */
export const getTypographySettings = createSelector(
  getAppSettingsState,
  appSettings => appSettings.typography
);

/**
 * Selects the font stylesheets to load, global file first and without duplicates.
 */
export const getTypographyFontCssUrls = createSelector(
  getTypographySettings,
  typography => Array.from(new Set([
    typography.fontCssUrl,
    ...Object.values(typography.variants).map(variant => variant?.fontCssUrl),
  ].filter((url): url is string => typeof url === 'string' && url.length > 0)))
);

/**
 * Selects the icons the merchant replaced, by icon name.
 */
export const getIconOverrides = createSelector(
  getAppSettingsState,
  appSettings => appSettings.icons
);
