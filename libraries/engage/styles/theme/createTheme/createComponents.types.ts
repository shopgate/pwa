import { fromPrimary } from '../utils/color';
import type { BaseTheme } from './index';

type Theme = Omit<BaseTheme, 'components'>;

/**
 * Leaf placeholders used in schemas.
 * (Schema values are placeholders; only keys matter.)
 */
type Leaf = string | number | boolean | null | undefined;

/**
 * Represents a component token value used during theme creation.
 *
 * A token can be provided as:
 * - a `string` (direct value), or
 * - a function that derives the value from theme tokens (e.g. palette).
 *
 * This enables component defaults / overrides like:
 * - `{ color: '#111' }`
 * - `{ color: (theme) => theme.palette.text.primary }`
 */
export type ComponentTokenValue<TTheme> =
  | string
  | number
  | ((theme: TTheme) => string | number);

/**
 * Derives the **resolved** components type from `componentsSchema`.
 *
 * Represents the components object on the final theme (e.g. via `useTheme()`),
 * where all token values are plain strings.
 *
 * Rules:
 * - Leaf values become `string`.
 * - Arrays (if present) are mapped element-by-element.
 * - Objects are recursively mapped and all keys are required.
 */
export type ComponentsFromSchema<TSchema> =
  TSchema extends Leaf ? string
  : TSchema extends readonly (infer U)[] ? readonly ComponentsFromSchema<U>[]
  : TSchema extends object ? { [K in keyof TSchema]: ComponentsFromSchema<TSchema[K]> }
  : string;

/**
 * Derives the **defaults** components type from `componentsSchema`.
 *
 * Represents the internal default token set shipped with the design system.
 * Defaults must cover the full schema (no missing keys), but each leaf can be
 * either a string or a theme-derived function.
 *
 * Rules:
 * - Leaf values become `ComponentTokenValue<TTheme>`.
 * - Arrays (if present) are mapped element-by-element.
 * - Objects are recursively mapped and all keys are required.
 */
export type ComponentsDefaultsFromSchema<TSchema, TTheme> =
  TSchema extends Leaf ? ComponentTokenValue<TTheme>
  : TSchema extends readonly (infer U)[] ? readonly ComponentsDefaultsFromSchema<U, TTheme>[]
  : TSchema extends object
  ? { [K in keyof TSchema]: ComponentsDefaultsFromSchema<TSchema[K], TTheme> }
  : ComponentTokenValue<TTheme>;

/**
 * Derives the **override** components type from `componentsSchema`.
 *
 * Represents what can be passed into `createTheme({ components: ... })`.
 * Overrides are deep-partial: users can provide any subset of tokens, while
 * still being guided by the schema for valid keys.
 *
 * Rules:
 * - Leaf values become `ComponentTokenValue<TTheme>`.
 * - Arrays (if present) are mapped element-by-element.
 * - Objects are recursively mapped and all properties are optional at every level.
 */
export type ComponentsOverrideFromSchema<TSchema, TTheme> =
  TSchema extends Leaf ? ComponentTokenValue<TTheme>
  : TSchema extends readonly (infer U)[] ? readonly ComponentsOverrideFromSchema<U, TTheme>[]
  : TSchema extends object
  ? { [K in keyof TSchema]?: ComponentsOverrideFromSchema<TSchema[K], TTheme> }
  : ComponentTokenValue<TTheme>;

/**
 * Derives the flattened component vars type from `componentsSchema`.
 *
 * Each top-level component entry is mapped to its `vars` section.
 * Leaf values become `string`.
 *
 * Example:
 * {
 *   price: {
 *     vars: {
 *       color: '';
 *     }
 *   }
 * }
 *
 * becomes:
 * {
 *   price: {
 *     color: string;
 *   }
 * }
 */
export type ComponentVarsFromSchema<TSchema> = {
  [K in keyof TSchema]:
  TSchema[K] extends { vars: infer TVars }
  ? ComponentsFromSchema<TVars>
  : never;
};

/**
 * Schema that defines the shape of the components object.
 *
 * Every mapping added to the components of createTheme should be added here to get proper typings
 * for the theme components.
 */
export const componentsSchema = {
  border: {
    vars: {
      light: '',
      medium: '',
      dark: '',
    },
  },
  price: {
    vars: {
      defaultColor: '',
      saleColor: '',
      strikedColor: '',
    },
  },
  button: {
    vars: {
      borderRadius: '',
      color: '',
      textColor: '',
    },
  },
  iconButton: {
    vars: {
      background: '',
      borderRadius: '',
      boxShadow: '',
    },
  },
  actionButton: {
    vars: {
      boxShadow: '',
      background: '',
      color: '',
    },
  },
  input: {
    vars: {
      background: '',
      border: '',
      text: '',
    },
  },
  separatorLine: {
    vars: {
      borderColor: '',
    },
  },
  ctaButton: {
    vars: {
      background: '',
      color: '',
    },
  },
  switch: {
    vars: {
      trackColor: '',
      checkedTrackColor: '',
      thumbColor: '',
    },
  },
  appBar: {
    vars: {
      background: '',
      color: '',
      floatingButtonBackgroundOpacity: '',
      floatingButtonBackdropBlur: '',
      floatingButtonBoxShadow: '',
      revealedBarBackgroundOpacity: '',
      revealedBarBackdropBlur: '',
    },
  },
  badge: {
    vars: {
      background: '',
    },
  },
  discountBadge: {
    vars: {
      background: '',
    },
  },
  icon: {
    vars: {
      xsmall: '',
      small: '',
      medium: '',
      large: '',
      strokeWidth: '',
    },
  },
  snackbar: {
    vars: {
      background: '',
      contrastText: '',
    },
  },
  tabBar: {
    vars: {
      background: '',
      minHeight: '',
      border: '',
      inactive: '',
      active: '',
      floatingBoxShadow: '',
      floatingMinHeight: '',
      badgeColor: '',
      badgeBackground: '',
      badgeBorderRadius: '',
      badgeTop: '',
      badgeLeft: '',
      iosBackground: '',
      iosBackgroundOpacity: '',
      iosBackdropFilter: '',
      iosBorder: '',
      iosEdgeLight: '',
      iosHighlight: '',
      iosActive: '',
      iosInactive: '',
      iosBadgeBackground: '',
      iosBadgeColor: '',
      androidBackground: '',
      androidHighlight: '',
      androidActive: '',
      androidInactive: '',
      androidBadgeBackground: '',
      androidBadgeColor: '',
    },
  },
  ratingStars: {
    vars: {
      filled: '',
      empty: '',
    },
  },
  swiper: {
    vars: {
      paginationBulletColor: '',
      paginationBulletActiveColor: '',
      paginationFractionBackground: '',
      paginationProgressbarBackground: '',
      paginationProgressbarActiveColor: '',
    },
  },
  navigator: {
    vars: {
      height: '',
    },
  },
  filterBar: {
    vars: {
      height: '',
    },
  },
  cards: {
    vars: {
      borderRadius: '',
      backgroundColor: '',
      borderWidth: '',
      borderColor: '',
      border: '',
      shadowColor: '',
    },
  },
  productCard: {
    vars: {
      padding: '',
      textPadding: '',
      textPaddingTop: '',
      imagePadding: '',
    },
  },
  tiles: {
    vars: {
      borderRadius: '',
      backgroundColor: '',
      borderWidth: '',
      borderColor: '',
      border: '',
      padding: '',
      textPadding: '',
      textPaddingTop: '',
      imagePadding: '',
    },
  },
  productImage: {
    vars: {
      borderRadius: '',
    },
  },
  productMedia: {
    vars: {
      margin: '',
      borderRadius: '',
    },
  },
} as const;

/**
 * Default component tokens.
 * Users can override any subset via `createTheme({ components: ... })`.
 *
 * `satisfies` ensures:
 * - you cover every schema entry
 * - functions get proper `Theme` typing
 */
export const componentsDefaults = {
  button: {
    vars: {
      borderRadius: 'var(--sg-shape-borderRadius, 4px)',
    },
  },
  iconButton: {
    vars: {
      background: t => t.palette.background.surface,
      borderRadius: t => t.shape.borderRadius,
    },
  },
  actionButton: {
    vars: {
      boxShadow: 'none',
      background: t => t.palette.background.surface,
      color: t => t.palette.secondary.main,
    },
  },
  border: {
    vars: {
      light: '#F2F2F2',
      medium: '#b5b5b5',
      dark: '#747474',
    },
  },
  price: {
    vars: {
      defaultColor: t => t.palette.text.primary,
      saleColor: t => t.palette.primary.main,
      strikedColor: t => t.palette.grey.dark,
    },
  },
  input: {
    vars: {
      background: '#F2F2F2',
      border: '#CCCCCC',
      text: t => t.palette.text.primary,
    },
  },
  separatorLine: {
    vars: {
      borderColor: '#EBEBEF',
    },
  },
  ctaButton: {
    vars: {
      background: t => t.palette.primary.main,
      color: t => t.contrastColor('var(--sg-components-ctaButton-background)'),
    },
  },
  appBar: {
    vars: {
      background: '#FFFFFF',
      color: t => t.contrastColor('var(--sg-components-appBar-background)'),
      floatingButtonBackgroundOpacity: '85%',
      floatingButtonBackdropBlur: '8px',
      floatingButtonBoxShadow: 'none',
      revealedBarBackgroundOpacity: '100%',
      revealedBarBackdropBlur: '0px',
    },
  },
  badge: {
    vars: {
      background: t => t.palette.secondary.main,
    },
  },
  discountBadge: {
    vars: {
      background: '#FF0000',
    },
  },
  icon: {
    vars: {
      xsmall: '0.75rem',
      small: '1.25rem',
      medium: '1.5rem',
      large: '2rem',
      strokeWidth: 'initial',
    },
  },
  snackbar: {
    vars: {
      background: '#323232',
    },
  },
  tabBar: {
    vars: {
      background: '#FFFFFF',
      minHeight: '0px',
      border: '#E6E6E6',
      inactive: '#747474',
      active: t => t.palette.secondary.main,
      floatingBoxShadow: '0 0 12px rgba(0, 0, 0, 0.24)',
      floatingMinHeight: '59px',
      badgeColor: '#FFFFFF',
      badgeBackground: t => t.palette.secondary.main,
      badgeBorderRadius: '8px',
      badgeTop: '-8px',
      badgeLeft: 'calc(50% + 20px)',
      iosBackground: '#FFFFFF',
      iosBackgroundOpacity: '35%',
      iosBackdropFilter: 'blur(5px) contrast(0.6) brightness(1.4) saturate(2)',
      iosBorder: 'rgba(255, 255, 255, 0.5)',
      iosEdgeLight: 'rgba(255, 255, 255, 0.9)',
      iosHighlight: 'rgba(218, 218, 224, 0.55)',
      iosActive: fromPrimary('min(l, 0.42) min(c, 0.13) h'),
      iosInactive: '#1D1D1F',
      iosBadgeBackground: '#E0281F',
      iosBadgeColor: '#FFFFFF',
      androidBackground: fromPrimary('0.95 min(c, 0.01) h'),
      androidHighlight: fromPrimary('0.91 min(c, 0.05) h'),
      androidActive: fromPrimary('0.25 min(c, 0.04) h'),
      androidInactive: fromPrimary('0.4 min(c, 0.03) h'),
      androidBadgeBackground: '#BA1A1A',
      androidBadgeColor: '#FFFFFF',
    },
  },
  ratingStars: {
    vars: {
      filled: t => t.palette.primary.main,
      empty: '#CCCCCC',
    },
  },
  swiper: {
    vars: {
      paginationBulletColor: t => t.palette.grey.medium,
      paginationBulletActiveColor: t => t.palette.grey.dark,
      paginationFractionBackground: t => t.palette.grey.light,
      paginationProgressbarBackground: t => t.palette.grey.light,
      paginationProgressbarActiveColor: t => t.palette.common.black,
    },
  },
  navigator: {
    vars: {
      height: 44,
    },
  },
  filterBar: {
    vars: {
      height: 48,
    },
  },
  cards: {
    vars: {
      borderRadius: 'var(--sg-shape-borderRadius)',
      backgroundColor: t => t.palette.background.surface,
      borderWidth: 0,
      borderColor: 'transparent',
      border: 'var(--sg-components-cards-borderWidth) solid var(--sg-components-cards-borderColor)',
      shadowColor: t => t.palette.shadow,
    },
  },
  productCard: {
    vars: {
      padding: 0,
      textPadding: 16,
      textPaddingTop: 'max(var(--sg-components-productCard-textPadding), 12px)',
      imagePadding: 0,
    },
  },
  tiles: {
    vars: {
      borderRadius: 'var(--sg-shape-borderRadius)',
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderColor: 'transparent',
      border: 'var(--sg-components-tiles-borderWidth) solid var(--sg-components-tiles-borderColor)',
      padding: 0,
      textPadding: 0,
      textPaddingTop: 'max(var(--sg-components-tiles-textPadding), 12px)',
      imagePadding: 0,
    },
  },
  productImage: {
    vars: {
      borderRadius: 'var(--sg-shape-borderRadius)',
    },
  },
  productMedia: {
    vars: {
      margin: 0,
      borderRadius: 0,
    },
  },
} satisfies ComponentsDefaults;

/** Internal defaults type (must cover full schema). */
export type ComponentsDefaults =
  ComponentsOverrideFromSchema<typeof componentsSchema, Theme>;

// The components options type represents the components input that can be provided to createTheme
export type ComponentsOptions =
  ComponentsOverrideFromSchema<typeof componentsSchema, Theme>;

// The components type represents the components after theme creation
export type Components = ComponentsFromSchema<typeof componentsSchema>;

export type ComponentVars = ComponentVarsFromSchema<typeof componentsSchema>;
