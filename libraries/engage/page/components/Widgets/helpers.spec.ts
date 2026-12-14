import { type WidgetSettings } from '@shopgate/engage/settings/types/appSettings';
import { getAppliedDefaultMargins, resolveWidgetLayout } from './helpers';

jest.mock('@shopgate/pwa-common/helpers/config', () => ({
  componentsConfig: {
    portals: {},
    widgets: {},
    widgetsV2: {
      '@shopgate/widgets/imageWidget': {
        path: '@shopgate/engage/page/widgets/Image',
        config: {
          layout: { applyMediaMargins: true },
        },
      },
      '@shopgate/widgets/headlineWidget': {
        path: '@shopgate/engage/page/widgets/Headline',
        config: {
          layout: {
            applyMediaMargins: {
              top: true,
              bottom: true,
            },
          },
        },
      },
      '@shopgate/widgets/buttonWidget': {
        path: '@shopgate/engage/page/widgets/Button',
        config: {
          layout: { applyButtonMargins: true },
        },
      },
      '@vendor/widgets/mixedWidget': {
        path: '@vendor/widgets/Mixed',
        config: {
          layout: {
            applyMediaMargins: {
              left: true,
              right: true,
            },
            applyButtonMargins: true,
          },
        },
      },
      '@vendor/widgets/buttonTopOnly': {
        path: '@vendor/widgets/ButtonTopOnly',
        config: {
          layout: {
            applyMediaMargins: false,
            applyButtonMargins: { top: true },
          },
        },
      },
      '@vendor/widgets/nullDeclaration': {
        path: '@vendor/widgets/NullDeclaration',
        config: {
          layout: {
            applyMediaMargins: null,
            applyButtonMargins: false,
          },
        },
      },
      '@shopgate/widgets/richTextWidget': {
        path: '@shopgate/engage/page/widgets/RichText',
      },
    },
  },
}));

const ALL_SIDES = {
  top: 'mediaMargins',
  bottom: 'mediaMargins',
  left: 'mediaMargins',
  right: 'mediaMargins',
} as const;

const VERTICAL_ONLY = {
  top: 'mediaMargins',
  bottom: 'mediaMargins',
} as const;

const BUTTON_SIDES = {
  top: 'buttonMargins',
  bottom: 'buttonMargins',
  left: 'buttonMargins',
  right: 'buttonMargins',
} as const;

const SETTINGS: WidgetSettings = {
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
};

const NO_LAYOUT = {
  marginTop: null,
  marginBottom: null,
  marginLeft: null,
  marginRight: null,
};

describe('page / components / Widgets / helpers', () => {
  describe('getAppliedDefaultMargins', () => {
    it('expands a blanket declaration to all sides', () => {
      expect(getAppliedDefaultMargins('@shopgate/widgets/imageWidget')).toEqual(ALL_SIDES);
    });

    it('passes a per side declaration through', () => {
      expect(getAppliedDefaultMargins('@shopgate/widgets/headlineWidget')).toEqual(VERTICAL_ONLY);
    });

    it('applies the button margins to a widget that asked for them', () => {
      expect(getAppliedDefaultMargins('@shopgate/widgets/buttonWidget')).toEqual(BUTTON_SIDES);
    });

    it('lets the media margins win on the sides a widget asked for both', () => {
      expect(getAppliedDefaultMargins('@vendor/widgets/mixedWidget')).toEqual({
        top: 'buttonMargins',
        bottom: 'buttonMargins',
        left: 'mediaMargins',
        right: 'mediaMargins',
      });
    });

    it('passes a per side button declaration through and ignores a false one', () => {
      expect(getAppliedDefaultMargins('@vendor/widgets/buttonTopOnly')).toEqual({
        top: 'buttonMargins',
      });
    });

    it('returns no sides for a null or false declaration', () => {
      expect(getAppliedDefaultMargins('@vendor/widgets/nullDeclaration')).toEqual({});
    });

    it('returns no sides for a widget without a declaration', () => {
      expect(getAppliedDefaultMargins('@shopgate/widgets/richTextWidget')).toEqual({});
    });

    it('returns no sides for an unknown widget', () => {
      expect(getAppliedDefaultMargins('@vendor/widgets/unknown')).toEqual({});
    });
  });

  describe('resolveWidgetLayout', () => {
    it('applies the margins to the sides a widget asked for', () => {
      expect(resolveWidgetLayout(NO_LAYOUT, ALL_SIDES, SETTINGS)).toEqual({
        marginTop: 16,
        marginBottom: 16,
        marginLeft: 8,
        marginRight: 8,
      });
    });

    it('applies the margins when the page config omits the sides', () => {
      expect(resolveWidgetLayout({}, ALL_SIDES, SETTINGS)).toEqual({
        marginTop: 16,
        marginBottom: 16,
        marginLeft: 8,
        marginRight: 8,
      });
    });

    it('leaves out the sides a widget did not ask for', () => {
      const layout = resolveWidgetLayout(NO_LAYOUT, VERTICAL_ONLY, SETTINGS);

      expect(layout).toEqual({
        marginTop: 16,
        marginBottom: 16,
        marginLeft: 0,
        marginRight: 0,
      });
    });

    it('applies the margins of the group a widget asked for', () => {
      expect(resolveWidgetLayout(NO_LAYOUT, BUTTON_SIDES, SETTINGS)).toEqual({
        marginTop: 12,
        marginBottom: 12,
        marginLeft: 4,
        marginRight: 4,
      });
    });

    it('resolves to zero when a widget asked for nothing', () => {
      expect(resolveWidgetLayout(NO_LAYOUT, {}, SETTINGS)).toEqual({
        marginTop: 0,
        marginBottom: 0,
        marginLeft: 0,
        marginRight: 0,
      });
    });

    it('lets the configuration of the widget win over the default', () => {
      const layout = resolveWidgetLayout({
        ...NO_LAYOUT,
        marginTop: 24,
      }, ALL_SIDES, SETTINGS);

      expect(layout.marginTop).toBe(24);
      expect(layout.marginBottom).toBe(16);
    });

    it('lets a configured zero win over the default', () => {
      const layout = resolveWidgetLayout({
        ...NO_LAYOUT,
        marginTop: 0,
      }, ALL_SIDES, SETTINGS);

      expect(layout.marginTop).toBe(0);
    });

    it('applies the configuration of a widget that asked for nothing', () => {
      const layout = resolveWidgetLayout({
        ...NO_LAYOUT,
        marginLeft: 12,
      }, {}, SETTINGS);

      expect(layout).toEqual({
        marginTop: 0,
        marginBottom: 0,
        marginLeft: 12,
        marginRight: 0,
      });
    });

    it('resolves to zero without a layout and without settings', () => {
      expect(resolveWidgetLayout(undefined, ALL_SIDES, undefined))
        .toEqual({
          marginTop: 0,
          marginBottom: 0,
          marginLeft: 0,
          marginRight: 0,
        });
    });
  });
});
