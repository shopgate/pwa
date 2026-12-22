import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { useElementSize } from '@shopgate/engage/core/hooks';
import { makeStyles, useActiveBreakpoint, useMediaQuery } from '@shopgate/engage/styles';
import { ActiveBreakpointContext } from '@shopgate/engage/styles/theme/providers/ActiveBreakpointProvider';
import { getAppBarSettings } from '@shopgate/engage/settings/selectors/appSettings';
import { useStopPageMomentum } from './useStopPageMomentum';

export const MEDIA_COLUMN_WIDTH = '50%';

/**
 * Builds the maximum height of the media column.
 * @param headerFloats Whether the product page shows the floating header.
 * @returns A CSS `calc()` expression.
 */
export const getMediaColumnHeight = (headerFloats: boolean) => (
  `calc(var(--vh-100) - ${headerFloats ? '0px' : 'var(--app-bar-height, 0px)'} - var(--tabbar-height, 0px))`
);

const PAGE_BOTTOM_SPACE = 'calc(var(--page-content-offset-bottom, 0px) + var(--keyboard-height, 0px))';

export interface ProductLayoutProps {
  /** The product media, shown as a sticky column on wide screens. */
  media: ReactNode;
  children: ReactNode;
}

const useStyles = makeStyles<{ headerFloats: boolean }>()((theme, { headerFloats }) => ({
  root: {
    [theme.breakpoints.up('md')]: {
      display: 'grid',
      gridTemplateColumns: `${MEDIA_COLUMN_WIDTH} minmax(0, 1fr)`,
      alignItems: 'start',
    },
  },
  media: {
    [theme.breakpoints.up('md')]: {
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      maxHeight: getMediaColumnHeight(headerFloats),
      marginBottom: `calc(-1 * ${PAGE_BOTTOM_SPACE})`,
    },
  },
}));

/**
 * Stacks the product media above the product information, and places them side by side from the
 * md breakpoint on. Responsive values inside the product information resolve against its width.
 * @param props The component props.
 * @param props.media The product media.
 * @param props.children The product information.
 * @returns The layout.
 */
const ProductLayout = ({ media, children }: ProductLayoutProps) => {
  const { variant: headerVariant, floating: floatingHeader } = useSelector(getAppBarSettings);
  const headerFloats = headerVariant === 'floating' && floatingHeader.product;
  const { classes, cx, theme } = useStyles({ headerFloats });
  const mediaRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const sideBySide = useMediaQuery(({ breakpoints }) => breakpoints.up('md'));
  useStopPageMomentum(mediaRef, sideBySide);
  const { width } = useElementSize(infoRef, { includeWidth: true });
  const viewportBreakpoint = useActiveBreakpoint();
  // Determine largest fitting breakpoint
  const infoBreakpoint = width
    ? theme.breakpoints.keys.filter(key => theme.breakpoints.values[key] <= width).pop()
    : viewportBreakpoint;

  return (
    <div className={cx(classes.root, 'theme__product__layout')}>
      <div ref={mediaRef} className={cx(classes.media, 'theme__product__layout__media')}>
        {media}
      </div>
      <div ref={infoRef} className="theme__product__layout__info">
        <ActiveBreakpointContext.Provider value={infoBreakpoint}>
          {children}
        </ActiveBreakpointContext.Provider>
      </div>
    </div>
  );
};

export default ProductLayout;
