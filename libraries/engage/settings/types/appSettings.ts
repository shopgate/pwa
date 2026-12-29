import type {
  ColorSchemeMode, ColorSchemeName, ShadowSize, TypographyVariant,
} from '@shopgate/engage/styles/theme';
import type { IconOverrides } from '@shopgate/engage/icons/types';

// Re-exported so consumers of these settings do not have to reach into the styles layer, which
// owns the type because it owns the elevation scale the sizes map to. `TypographyVariant` and the
// color scheme types are reused for the same reason - the theme owns the variant and scheme lists.
export type {
  ColorSchemeMode, ColorSchemeName, ShadowSize, TypographyVariant,
};

export const COLOR_SCHEME_SELECTABLE = 'selectable';

/**
 * What the app settings can configure: a color scheme that is binding, or `selectable` to let
 * visitors pick one themselves. Distinct from the theme's `ColorSchemeMode`, which is what a
 * visitor can pick - `selectable` is a permission rather than an appearance, and maps to the
 * theme's `system` mode.
 */
export type DefaultColorSchemeMode = ColorSchemeName | typeof COLOR_SCHEME_SELECTABLE;

/**
 * Recursively optional variant of `T`. The settings sources send only what a merchant configured,
 * and the admin preview additionally prunes the fields its visibility conditions hide.
 */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface AppSettingsState {
  settings: {
    appSettings: AppSettingsSlice;
  };
}

/**
 * The merchant-facing screen sizes for the product list types. Each maps to a theme
 * breakpoint inside the consuming hook (small → xs, medium → sm, large → md).
 */
export type ScreenSize = 'small' | 'medium' | 'large';

/**
 * A value keyed by screen size. Partial: any unset size cascades down to the next smaller
 * defined value (see useResponsiveValue).
 */
export type PerScreenSize = Partial<Record<ScreenSize, number>>;

/**
 * Number of product columns to render, keyed by screen size.
 */
export type ProductColumns = PerScreenSize;

/**
 * Settings for the ProductGrid list type.
 */
export interface ProductGridSettings {
  columns: ProductColumns;
}

/**
 * Name-clamping shared by the card and tile product surfaces.
 */
export interface ProductNameSettings {
  /** Max number of lines the product name is clamped to before an ellipsis. */
  maxLines: number;
}

/**
 * Drop shadow of the card surface.
 */
export interface ShadowSettings {
  /** Which preset elevation to draw. `none` renders no shadow at all. */
  size: ShadowSize;
}

/**
 * Number of slides to render side by side, keyed by screen size. Fractional values are allowed.
 */
export type SlidesPerView = PerScreenSize;

/**
 * Settings for the ProductSlider list type.
 */
export interface ProductSliderSettings {
  slidesPerView: SlidesPerView;
}

/**
 * Buttons on product tiles and on the image of the product page.
 */
export interface ProductActionButtonsSettings {
  /** Corner of the image the action buttons are placed in. */
  position: 'topRight' | 'bottomRight';
  /** `actionButton` adds a cart button next to the favorites button, `button` one below the tile. */
  addToCart: 'hidden' | 'actionButton' | 'button';
  /** Whether the action buttons line up side by side or stacked. */
  direction: 'horizontal' | 'vertical';
  /** Whether the product page shows a share button next to the favorites button. */
  showShareButton: boolean;
}

/**
 * Whether a bar at the bottom of a page spans the full width or floats as a pill. A floating tab
 * bar makes it float regardless.
 */
export type FooterBarVariant = 'fixed' | 'floating';

/**
 * Settings for the add to cart bar of the product page.
 */
export interface ProductAddToCartBarSettings {
  variant: FooterBarVariant;
  /** Whether a quantity stepper sits next to the add to cart button. */
  quantityPicker: boolean;
}

/**
 * Settings for the payment bar of the cart.
 */
export interface CartPaymentBarSettings {
  /** `floating` moves the totals into the page and leaves only the checkout button below. */
  variant: FooterBarVariant;
}

/**
 * Settings for coupons in the cart.
 */
export interface CartCouponSettings {
  /** Replaces the coupon input with a note that coupons can be redeemed at checkout. */
  hideInput: boolean;
}

/**
 * Settings for the free shipping bar of the cart.
 */
export interface CartFreeShippingBarSettings {
  show: boolean;
  /** Cart value from which shipping is free. The bar stays hidden while it is 0. */
  threshold: number;
}

/**
 * Settings for the recently viewed products in one place of the app.
 */
export interface RecentlyViewedProductsSettings {
  /** Whether the place shows the products that were viewed last. */
  show: boolean;
}

/**
 * Settings for the cart page.
 */
export interface CartSettings {
  paymentBar: CartPaymentBarSettings;
  coupon: CartCouponSettings;
  freeShippingBar: CartFreeShippingBarSettings;
  /** For the empty cart. */
  recentlyViewed: RecentlyViewedProductsSettings;
}

/**
 * Settings for the favorites page.
 */
export interface FavoritesSettings {
  /** For the empty favorites. */
  recentlyViewed: RecentlyViewedProductsSettings;
}

/**
 * Settings for the product rating stars.
 */
export interface ProductRatingSettings {
  /**
   * Whether rating stars are also rendered for products that have no rating yet.
   */
  showEmptyStars: boolean;
  /** Whether ratings, reviews and the entry points to the review pages are shown. */
  showReviews: boolean;
  /** Whether the app offers to write a review. */
  showWriteReview: boolean;
}

/**
 * Settings for the product manufacturer.
 */
export interface ProductManufacturerSettings {
  /** Whether the product page shows the manufacturer below the product name. */
  showOnProductPage: boolean;
}

/**
 * Settings for the product discount badge.
 */
export interface ProductDiscountBadgeSettings {
  /** Whether the product page shows the discount badge on the product image. */
  showOnProductPage: boolean;
}

/**
 * Display type of a characteristic in the variant selector.
 */
export type VariantSelectorType = 'dropdown' | 'chips';

/**
 * Where swatch colors and images come from: the image of the variant or a property of it.
 */
export type VariantSwatchSource = 'variantImage' | 'property';

/**
 * Settings for the variant selector on the product page and in the variant sheet.
 */
export interface ProductVariantSelectorSettings {
  /** Display type of all characteristics that are not shown as swatches. */
  type: VariantSelectorType;
  /** Whether the characteristics listed below are shown as swatches. */
  swatchesEnabled: boolean;
  /** Comma separated characteristic labels that are shown as swatches. */
  swatchCharacteristics: string;
  swatchSource: VariantSwatchSource;
  /** Shape of swatches. `square` uses the border radius of the theme. */
  swatchShape: 'round' | 'square';
  /** Zoom of image swatches in percent, 100 shows the whole image. */
  swatchImageZoom: number;
  /** Product property that holds the swatch color or image when `swatchSource` is `property`. */
  swatchProperty: string;
  /** `wrap` breaks chips into lines, `scroll` keeps them in one swipeable row. */
  chipsLayout: 'wrap' | 'scroll';
  /** Whether the first available variant is preselected. */
  preselect: boolean;
  /** How values are shown whose variants are all sold out. */
  soldOut: 'strike' | 'hide' | 'none';
}

/**
 * Settings for the category and filter bar above product lists: subcategory chips, sort and
 * filter.
 */
export interface ProductFilterBarSettings {
  /** Whether categories with products show their subcategories as chips in the bar. */
  showSubcategoryChips: boolean;
  /** Whether categories that still have subcategories show sort and filter above their products. */
  showOnParentCategories: boolean;
  /** Whether the bar slides out while scrolling down. */
  hideOnScroll: boolean;
}

/**
 * How the image gallery of the product page shows the position of the visible image. The `Below`
 * variants place the indicator under the image instead of on top of it, `none` hides it.
 */
export type ProductGalleryPagination =
  'bullets' | 'bulletsBelow' | 'fraction' | 'fractionBelow' | 'progressbar' | 'none';

/**
 * Settings for the image gallery of the product page.
 */
export interface ProductGallerySettings {
  pagination: ProductGalleryPagination;
  /** Shows a strip of thumbnails below the image gallery of the product page. */
  thumbnails: boolean;
}

/**
 * Settings for product presentation across the app.
 */
export interface ProductSettings {
  grid: ProductGridSettings;
  slider: ProductSliderSettings;
  rating: ProductRatingSettings;
  manufacturer: ProductManufacturerSettings;
  discountBadge: ProductDiscountBadgeSettings;
  /** Product cards (sliders, relations, live shopping). */
  card: { productName: ProductNameSettings };
  /** Product grid tiles. */
  tile: { productName: ProductNameSettings };
  variantSelector: ProductVariantSelectorSettings;
  actionButtons: ProductActionButtonsSettings;
  filterBar: ProductFilterBarSettings;
  gallery: ProductGallerySettings;
  addToCartBar: ProductAddToCartBarSettings;
  /** For the product page. */
  recentlyViewed: RecentlyViewedProductsSettings;
}

/**
 * How subcategories are presented, unless the category and filter bar shows them as chips.
 */
export type CategoryLayout = 'list' | 'grid';

/**
 * Settings for category navigation on the browse page and on category pages.
 */
export interface CategorySettings {
  layout: CategoryLayout;
  grid: {
    /** Number of category columns, keyed by screen size. */
    columns: PerScreenSize;
  };
  /** Whether the list, the chips and the category menu show images. The grid always does. */
  showImages: boolean;
  /**
   * Whether list, grid and chips start with an entry that shows all products of the category.
   * Only supported by some integrations.
   */
  showAllProducts: boolean;
}

/**
 * The visual style of the card surface.
 */
export type CardStyle = 'shadow' | 'border' | 'flat';

/**
 * Settings for the themed card surface (checkout sections, address cards, sliders).
 */
export interface CardSettings {
  style: CardStyle;
  shadow: ShadowSettings;
}

/**
 * An aspect ratio expressed as width and height parts. Only the proportion matters -
 * { width: 4, height: 5 } and { width: 8, height: 10 } are equivalent.
 */
export interface AspectRatio {
  /**
   * The width part of the proportion.
   */
  width: number;
  /**
   * The height part of the proportion.
   */
  height: number;
}

/**
 * A single image resolution requested from the image service.
 */
export interface ImageResolution {
  /**
   * Width in pixels.
   */
  width: number;
  /**
   * Height in pixels, derived from the configured aspect ratio.
   */
  height: number;
}

/**
 * The product image contexts. pdp drives the product detail page, gallery the fullscreen gallery,
 * and list every grid, slider, list and row tile.
 */
export type ProductImageContext = 'pdp' | 'gallery' | 'list';

/**
 * Settings for a single product image context. The pixel dimensions are not configurable - they
 * are derived from the built-in base widths for the context (see PRODUCT_IMAGE_BASE_WIDTHS) so
 * that image weight stays under the theme's control.
 */
export interface ProductImageContextSettings {
  /**
   * The aspect ratio images in this context are rendered at.
   */
  ratio: AspectRatio;
}

/**
 * Settings for the product image contexts.
 */
export interface ProductImageSettings {
  /**
   * The aspect ratio applied to every context that does not override it.
   */
  ratio: AspectRatio;
  /**
   * Whether product images get an inset shadow. Applies to the image and to the placeholder that
   * stands in for it, so both keep the same silhouette.
   */
  showInnerShadow: boolean;
  /**
   * Overrides for the product detail page.
   */
  pdp?: ProductImageContextSettings;
  /**
   * Overrides for the fullscreen gallery.
   */
  gallery?: ProductImageContextSettings;
  /**
   * Overrides for grid, slider, list and row tiles.
   */
  list?: ProductImageContextSettings;
}

/**
 * Settings for images that are served through the image service.
 *
 * quality, fillColor and fillTransparent sit here rather than under product because they are not
 * product specific - getFullImageSource applies them to every image that goes through the image
 * service, including category images, carrier logos and page builder widget images.
 */
export interface ImageSettings {
  /**
   * Compression quality passed to the image service, 1 to 100.
   */
  quality: number;
  /**
   * The color the image service fills letterboxed areas with. A source may send any CSS color -
   * named, hex 3/6/8, rgb(), rgba(), hsl() - or one of Thumbor's own keywords: 'auto', 'blur',
   * 'transparent'. The value reaches the store untouched and the reducer converts it into a
   * Thumbor color token, so everything reading this field gets a wire-ready value.
   */
  fillColor: string;
  /**
   * Thumbor's fill_transparent argument - whether transparent areas of the source image are
   * filled too. True is what the legacy 'FFFFFF,1' config expressed.
   */
  fillTransparent: boolean;
  /**
   * Aspect ratios for the product image contexts.
   */
  product: ProductImageSettings;
  /**
   * Category images in the category list, grid and chips.
   */
  category: {
    ratio: AspectRatio;
  };
}

/**
 * Default margins around a group of widgets, like the media widgets (images, sliders and videos)
 * or the button widgets. Applied per side, and only to widgets that ask for them.
 */
export interface WidgetMarginSettings {
  /**
   * Margin above the widget.
   */
  top: number;
  /**
   * Margin below the widget.
   */
  bottom: number;
  /**
   * Margin left of the widget.
   */
  left: number;
  /**
   * Margin right of the widget.
   */
  right: number;
}

/**
 * Margins around media widgets.
 * @deprecated Use {@link WidgetMarginSettings}, which also describes the button widget margins.
 */
export type MediaMarginSettings = WidgetMarginSettings;

/**
 * Settings for the cms widgets.
 */
export interface WidgetSettings {
  /**
   * Margins around media widgets.
   */
  mediaMargins: WidgetMarginSettings;
  /**
   * Margins around button widgets.
   */
  buttonMargins: WidgetMarginSettings;
}

/**
 * Settings for the app's overall appearance.
 */
export interface AppearanceSettings {
  /**
   * The color scheme the app renders in. A binding `light` or `dark` always applies, while
   * `selectable` starts from the operating system preference and lets the visitor pick another.
   */
  defaultColorSchemeMode: DefaultColorSchemeMode;
}

/**
 * What a header button or tab bar item does. Extensions can register further actions under their
 * own names.
 */
export type NavigationActionType =
  | 'none'
  | 'home'
  | 'link'
  | 'openSearch'
  | 'share'
  | 'scanner'
  | 'storeFinder'
  | 'cart'
  | 'favorites'
  | 'browse'
  | 'more'
  | 'categoryDrawer';

/**
 * A configurable button of the header or item of the tab bar.
 */
export interface NavigationActionSettings {
  /** The action, or the name an extension registered its action under. */
  action: NavigationActionType | string;
  /** Key of a theme icon. Empty uses the icon of the action. */
  icon: string;
  /** Target path of the `link` action. */
  link: string;
}

/**
 * The button slots of the header: one on the left next to the back button, two on the right.
 */
export type AppBarButtonSlot = 'left1' | 'right1' | 'right2';

/**
 * `fixed` keeps the bar on every page, `floating` lets logo and buttons float over the pages
 * selected in `floating`.
 */
export type AppBarVariant = 'fixed' | 'floating';

/**
 * How the floating header reacts to scrolling.
 */
export type AppBarScrollBehavior = 'revealBar' | 'scrollAway';

/**
 * Settings for the header.
 */
export interface AppBarSettings {
  variant: AppBarVariant;
  /** Whether the start page shows the logo in the header. */
  showLogo: boolean;
  logoPosition: 'left' | 'center' | 'right';
  buttons: Record<AppBarButtonSlot, NavigationActionSettings>;
  floating: {
    scrollBehavior: AppBarScrollBehavior;
    /** Whether the header floats on the home page. */
    home: boolean;
    /** Whether the header floats on the product page. */
    product: boolean;
  };
}

/**
 * Page types that can show the search bar below the header.
 */
export type SearchBarPage = 'home' | 'category' | 'search' | 'product' | 'page' | 'favorites';

/**
 * Settings for the More page.
 */
export interface MoreMenuSettings {
  /** Whether the More page links to the page with the app permissions. */
  showAppSettings: boolean;
}

/**
 * Settings for the search bar below the header.
 */
export type PersistentSearchBarSettings = Record<SearchBarPage, boolean> & {
  /** Whether the bar slides out while scrolling down. */
  hideOnScroll: boolean;
};

/**
 * Settings for the search.
 */
export interface SearchSettings {
  persistentBar: PersistentSearchBarSettings;
  /** Whether the search field offers the scanner, in apps that support it. */
  showScannerIcon: boolean;
  /** For the opened search and the search without results. */
  recentlyViewed: RecentlyViewedProductsSettings;
}

export interface AppSettings {
  navigation: {
    appBar: AppBarSettings;
    tabBar: {
      /**
       * Whether the tab bar follows the settings below or the look of the operating system.
       */
      style: 'individual' | 'system';
      variant: 'fixed' | 'floating'
      transition: 'fade' | 'slide';
      showLabels: boolean;
      hideOnScroll: boolean;
      fixed: {
        borderEnabled: boolean;
      }
      favorites: {
        /**
         * Whether the favorites tab bar icon renders the number of favorites within its badge.
         */
        showCounter: boolean;
      }
      /**
       * The ordered tab bar items. Missing means the app's default list.
       */
      items?: NavigationActionSettings[];
    }
    moreMenu: MoreMenuSettings;
  }
  product: ProductSettings;
  category: CategorySettings;
  search: SearchSettings;
  cart: CartSettings;
  favorites: FavoritesSettings;
  /**
   * Settings for images that are served through the image service.
   */
  images: ImageSettings;
  cards: CardSettings;
  typography: TypographySettings;
  appearance: AppearanceSettings;
  /**
   * Settings for the cms widgets.
   */
  widgets: WidgetSettings;
  /**
   * Icons the merchant replaced, by icon name.
   */
  icons: IconOverrides;
}

/**
 * A font stylesheet to load. The file carries the `@font-face` rules and points its target at the
 * new family itself, e.g. `:root { --sg-typography-h1-fontFamily: 'Recoleta'; }`.
 */
export interface FontCssSettings {
  /**
   * Absolute url of the stylesheet.
   */
  fontCssUrl?: string;
}

/**
 * Typography settings. The top level file applies to everything, a variant entry only to that
 * variant. Variant files are loaded after the global one, so they win at equal specificity.
 */
export interface TypographySettings extends FontCssSettings {
  /**
   * Per variant font stylesheets, keyed by typography variant.
   */
  variants: Partial<Record<TypographyVariant, FontCssSettings>>;
}

/**
 * What a settings source actually sends. Every field is optional, so the reducer fills the gaps
 * from its defaults instead of leaving consumers with undefined.
 */
export type AppSettingsPayload = DeepPartial<AppSettings>;

/**
 * The stored app settings slice. Extends the raw {@link AppSettings} values
 * with metadata that is derived by the reducer rather than supplied by a
 * source (admin sync / jsonp).
 */
export interface AppSettingsSlice extends AppSettings {
  /**
   * Whether the settings have been hydrated from a source (admin sync / jsonp).
   * While `false` the values are the built-in defaults and should be treated as
   * unreliable, so consumers can fall back to the legacy settings system.
   */
  isHydrated: boolean;
}
