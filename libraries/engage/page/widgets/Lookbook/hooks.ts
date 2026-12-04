import { useMemo, type CSSProperties } from 'react';
import { useWidget } from '@shopgate/engage/page/hooks';
import type { ProductsWidgetInputConfig } from '@shopgate/engage/page/helpers';
import type { HeadlineProps } from '../../components/WidgetHeadline/WidgetHeadline';
import type { WidgetButtonAlignment } from '../../components/WidgetButton/WidgetButton';
import { resolveBorderRadiusFromWidgetConfig } from '../../helpers';

/** One look with its picture, texts and the products shown on it. */
export interface Look {
  /** The picture of the look. */
  image?: {
    url?: string;
    altText?: string;
  };
  /** An https video that plays muted in a loop instead of the image. */
  videoUrl?: string;
  /** Shown below the image and as title of the product sheet. */
  title?: string;
  /** Rich text shown below the title. */
  text?: string;
  /** The product source of the look. */
  products?: Partial<ProductsWidgetInputConfig>;
}

/**
 * Configuration of the Lookbook widget.
 */
export interface LookbookWidgetConfig {
  /** Whether the headline is shown. */
  showHeadline?: boolean;
  /** The headline above the looks. */
  headline?: HeadlineProps;
  /** The looks. */
  looks?: Look[];
  /** Spacing between the looks in px. */
  imageSpacing?: number;
  /** Corner radius of the images. */
  borderRadius?: 'default' | 'none' | 'rounded' | 'custom';
  /** Corner radius in px when the radius is custom. */
  borderRadiusCustom?: number;
  /** Whether the products of the look in front are shown below the slider. */
  showProductStrip?: boolean;
  /** Whether each look has a button that opens all its products in a sheet. */
  showShopTheLook?: boolean;
  /** Where the "Shop the look" button sits. */
  buttonAlignment?: WidgetButtonAlignment;
  /** Sort order of the products. */
  sort?: 'relevance' | 'priceDesc' | 'priceAsc';
  /** Whether the cards show the product name. */
  showName?: boolean;
  /** Whether the cards show the price. */
  showPrice?: boolean;
  /** Whether the cards show the rating. */
  showRating?: boolean;
}

export const LOOK_PRODUCT_COUNT = 30;

/**
 * Hook to access the Lookbook widget configuration.
 * @returns The widget context, the headline when shown, the looks with an image and the resolved
 * settings.
 */
export const useLookbookWidget = () => {
  const widget = useWidget<LookbookWidgetConfig>();
  const {
    looks = [],
    imageSpacing = 16,
    borderRadius = 'default',
    borderRadiusCustom,
    showProductStrip = true,
    showShopTheLook = false,
    buttonAlignment = 'center',
    sort = 'relevance',
    showName = true,
    showPrice = true,
    showRating = true,
  } = widget.config;

  const looksWithImage = useMemo(() => looks.filter(look => look?.image?.url), [looks]);

  const productSettings = useMemo(() => ({
    productCount: LOOK_PRODUCT_COUNT,
    sort,
    showName,
    showPrice,
    showRating,
  }), [sort, showName, showPrice, showRating]);

  const { marginLeft, marginRight } = widget.layout;
  const sliderStyle = useMemo(() => ({
    ...marginLeft ? {
      marginLeft: marginLeft * -1,
      paddingLeft: marginLeft,
      '--swiper-pagination-inset-left': `-${marginLeft}px`,
    } : {},
    ...marginRight ? {
      marginRight: marginRight * -1,
      paddingRight: marginRight,
      '--swiper-pagination-inset-right': `-${marginRight}px`,
    } : {},
  }) as CSSProperties, [marginLeft, marginRight]);

  return {
    widget,
    headline: widget.config.showHeadline && widget.config.headline?.text
      ? widget.config.headline
      : null,
    looks: looksWithImage,
    imageSpacing,
    sliderStyle,
    borderRadius: resolveBorderRadiusFromWidgetConfig({
      borderRadius,
      borderRadiusCustom,
    }),
    showProductStrip,
    showShopTheLook,
    buttonAlignment,
    productSettings,
  };
};
