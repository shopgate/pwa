import {
  useRef, useState, type ComponentType, type ReactNode,
} from 'react';
import { makeStyles, useResponsiveValue } from '@shopgate/engage/styles';
import { SheetDrawer as SheetDrawerComponent, Swiper, Typography } from '@shopgate/engage/components';
import { Button } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { WidgetContext } from '@shopgate/engage/page/components/Widgets/WidgetContext';
import WidgetHeadline from '../../components/WidgetHeadline';
import WidgetRichText from '../../components/WidgetRichText';
import { JUSTIFY_CONTENT } from '../../components/WidgetButton/WidgetButton';
import ProductSliderWidget from '../ProductSlider';
import ProductListWidget from '../ProductList';
import LookMedia from './LookMedia';
import { useLookbookWidget } from './hooks';

const SheetDrawer = SheetDrawerComponent as unknown as ComponentType<{
  isOpen: boolean;
  onClose: () => void;
  onDidClose?: () => void;
  title?: string;
  children?: ReactNode;
}>;

const useStyles = makeStyles()(theme => ({
  slider: {
    '& .swiper-pagination-progressbar.swiper-pagination-horizontal': {
      position: 'relative',
      top: 'auto',
      marginTop: theme.spacing(2),
    },
  },
  look: {
    height: '100%',
    '&[data-selected]': {
      outline: `2px solid ${theme.palette.primary.main}`,
      outlineOffset: -2,
    },
  },
  content: {
    padding: theme.spacing(2, 2, 0),
  },
  title: {
    margin: theme.spacing(0, 0, 1),
  },
  buttonRow: {
    display: 'flex',
    marginTop: theme.spacing(2),
  },
}));

/** The LookbookWidget shows looks in a slider together with the products shown on them. */
const Lookbook = () => {
  const {
    widget,
    headline,
    looks,
    imageSpacing,
    borderRadius,
    showProductStrip,
    showShopTheLook,
    buttonAlignment,
    productSettings,
  } = useLookbookWidget();
  const { classes, cx } = useStyles();
  const slidesPerView = useResponsiveValue({
    xs: 1.15,
    sm: 2.15,
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [sheetIndex, setSheetIndex] = useState<number | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  if (!looks.length) return null;

  const lookContext = (index: number, config: object) => ({
    ...widget,
    code: `${widget.code}-look-${index}`,
    config: {
      ...productSettings,
      ...config,
      products: looks[index]?.products,
    },
  });

  const active = Math.min(activeIndex, looks.length - 1);
  const isSelectable = showProductStrip && looks.length > 1;
  const sheetLook = sheetIndex !== null ? looks[sheetIndex] : null;

  const openSheet = (index: number) => {
    setSheetIndex(index);
    setIsSheetOpen(true);
  };

  const restoreFocus = () => {
    if (sheetIndex !== null) {
      buttonRefs.current[sheetIndex]?.focus();
    }
  };

  return (
    <div className="widget__lookbook">
      {headline ? <WidgetHeadline headline={headline} /> : null}
      <Swiper
        className={cx(classes.slider, 'widget__lookbook__slider')}
        slidesPerView={slidesPerView}
        spaceBetween={imageSpacing}
        indicators
        paginationType="progressbar"
        onSlideChange={(index: unknown) => {
          if (typeof index === 'number') {
            setActiveIndex(index);
          }
        }}
        {...widget.isPreview ? { touchStartPreventDefault: true } : {}}
      >
        {looks.map((look, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Swiper.Item key={index}>
            {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
            <div
              className={cx(classes.look, 'widget__lookbook__look')}
              data-selected={(isSelectable && index === active) || undefined}
              onClick={isSelectable ? () => setActiveIndex(index) : undefined}
            >
              <LookMedia look={look} borderRadius={borderRadius} />
              <div className={cx(classes.content, 'widget__lookbook__content')}>
                {look.title ? (
                  <Typography variant="h3" className={cx(classes.title, 'widget__lookbook__title')}>
                    {look.title}
                  </Typography>
                ) : null}
                <WidgetRichText content={look.text} />
                {showShopTheLook ? (
                  <div
                    className={cx(classes.buttonRow, 'widget__lookbook__button')}
                    style={{ justifyContent: JUSTIFY_CONTENT[buttonAlignment] }}
                    data-alignment={buttonAlignment}
                  >
                    <Button
                      ref={(element: HTMLButtonElement | null) => {
                        buttonRefs.current[index] = element;
                      }}
                      color="primary"
                      fullWidth={buttonAlignment === 'fullWidth'}
                      aria-label={look.title
                        ? i18n.text('page.lookbook.shop_the_look_label', { title: look.title })
                        : undefined}
                      onClick={() => openSheet(index)}
                    >
                      {i18n.text('page.lookbook.shop_the_look')}
                    </Button>
                  </div>
                ) : null}
              </div>
            </div>
          </Swiper.Item>
        ))}
      </Swiper>
      {showProductStrip ? (
        <div className="widget__lookbook__products">
          <WidgetContext.Provider
            value={lookContext(active, {
              slideAutomatic: false,
              endlessSlider: false,
            })}
          >
            <ProductSliderWidget key={active} />
          </WidgetContext.Provider>
        </div>
      ) : null}
      {showShopTheLook ? (
        <SheetDrawer
          isOpen={isSheetOpen}
          title={sheetLook?.title || i18n.text('page.lookbook.shop_the_look')}
          onClose={() => setIsSheetOpen(false)}
          onDidClose={restoreFocus}
        >
          <WidgetContext.Provider value={lookContext(sheetIndex ?? 0, { loadMoreButton: false })}>
            <ProductListWidget key={sheetIndex} />
          </WidgetContext.Provider>
        </SheetDrawer>
      ) : null}
    </div>
  );
};

export default Lookbook;
