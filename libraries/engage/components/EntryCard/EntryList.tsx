import { createContext, useMemo } from 'react';
import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { useIsShown } from '@shopgate/engage/core/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import { getCardSettings } from '@shopgate/engage/settings/selectors/appSettings';
import { useProductImageSettings } from '@shopgate/engage/settings/hooks';

const LARGE_IMAGE_FACTOR = 1.4;
const NARROW_CARD_CONTENT = 320;

export interface EntryListContextValue {
  /** Number of cards next to each other. */
  columns: number;
  /** Whether the list was already on screen before the current render. */
  isShown: { current: boolean };
}

export const EntryListContext = createContext<EntryListContextValue>({
  columns: 1,
  isShown: { current: false },
});

export interface EntryListProps {
  children: ReactNode;
  className?: string;
  /** Number of cards next to each other. */
  columns?: number;
  /** Shows larger images, for cards that have a lot of room. */
  largeImages?: boolean;
}

/**
 * Finds the width of the image column. Portrait images get a narrower column and landscape images
 * a wider one, so that all cards are about equally high.
 * @param ratio The configured width and height parts of product images.
 * @param isLarge Whether the cards have a lot of room.
 * @returns A CSS length that shrinks on narrow cards.
 */
const getImageColumnWidth = (ratio: number[] | null | undefined, isLarge: boolean) => {
  const [width, height] = ratio ?? [1, 1];
  const value = width / height;
  let columnWidth = 96;

  if (value < 0.9) {
    columnWidth = 84;
  } else if (value > 1.5) {
    columnWidth = 128;
  } else if (value > 1.1) {
    columnWidth = 116;
  }

  const factor = isLarge ? LARGE_IMAGE_FACTOR : 1;
  return `min(${Math.round(columnWidth * factor)}px, ${Math.round((columnWidth / NARROW_CARD_CONTENT) * 100)}%)`;
};

const useStyles = makeStyles<{ columns: number; imageWidth: string }>({ name: 'EntryList' })((theme, { columns, imageWidth }) => ({
  root: {
    '--entry-card-image-width': imageWidth,
    ...(columns > 1 ? {
      display: 'grid',
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      gap: theme.spacing(1.5),
      '&[data-flat]': {
        rowGap: 0,
        columnGap: theme.spacing(4),
      },
    } : {
      '& > .engage__entry-card:not(:last-child)': {
        marginBottom: theme.spacing(1.5),
      },
      '&[data-flat] > .engage__entry-card': {
        marginBottom: 0,
      },
    }),
  },
}));

/**
 * A list of entry cards, used by the cart and the favorites.
 * @returns The list.
 */
const EntryList = ({
  children, className, columns = 1, largeImages = false,
}: EntryListProps) => {
  const { list } = useProductImageSettings();
  const { style } = useSelector(getCardSettings);
  const { classes, cx } = useStyles({
    columns,
    imageWidth: getImageColumnWidth(list?.ratio, largeImages),
  });
  const isShown = useIsShown();
  const contextValue = useMemo(() => ({
    columns,
    isShown,
  }), [columns, isShown]);

  return (
    <EntryListContext.Provider value={contextValue}>
      <ul
        className={cx(classes.root, 'engage__entry-list', 'ui-shared__card-list', className)}
        data-flat={style === 'flat' || undefined}
      >
        {children}
      </ul>
    </EntryListContext.Provider>
  );
};

export default EntryList;
