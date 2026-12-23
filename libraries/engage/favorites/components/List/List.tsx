import {
  useCallback, useMemo, useRef, useState,
} from 'react';
import { useSelector } from 'react-redux';
import { EntryList } from '@shopgate/engage/components';
import { Button } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { useElementSize, useEmptyStateFadeIn } from '@shopgate/engage/core/hooks';
import { ProductListTypeProvider, ProductProvider } from '@shopgate/engage/product/providers';
import { makeStyles } from '@shopgate/engage/styles';
import {
  makeGetFavorites,
  getUseGetFavoriteIdsPipeline,
} from '@shopgate/pwa-common-commerce/favorites/selectors';
import { FAVORITES_SHOW_LIMIT } from '../../constants';
import Item from '../Item';
import type { FavoriteItemProps, FavoritesProduct } from '../Item/Item';

export interface FavoriteListProps {
  id: string;
  addToCart: FavoriteItemProps['addToCart'];
  removeItem: (listId: string, productId: string) => void;
}

interface FavoritesEntry {
  productId: string;
  notes?: string;
  quantity?: number;
  product?: FavoritesProduct;
}

const TWO_COLUMNS_MIN_WIDTH = 600;
const THREE_COLUMNS_MIN_WIDTH = 1100;

const useStyles = makeStyles()(theme => ({
  root: {
    padding: theme.spacing(1.5, 2, 0),
  },
  loadMoreButton: {
    marginTop: theme.spacing(2),
  },
}));

/**
 * Finds the number of columns for the available width.
 * @param width The width of the list in px.
 * @returns The number of columns.
 */
const getColumns = (width: number) => {
  if (width >= THREE_COLUMNS_MIN_WIDTH) {
    return 3;
  }

  return width >= TWO_COLUMNS_MIN_WIDTH ? 2 : 1;
};

/**
 * The products of a favorites list.
 * @returns The products of the list.
 */
const FavoriteList = ({ id, removeItem, addToCart }: FavoriteListProps) => {
  const { classes } = useStyles();
  const getFavorites = useMemo(
    () => makeGetFavorites(() => id) as unknown as (state: unknown) => FavoritesEntry[],
    [id]
  );
  const items = useSelector(getFavorites);
  const useGetFavoriteIdsPipeline = useSelector(getUseGetFavoriteIdsPipeline);
  const [limit, setLimit] = useState(FAVORITES_SHOW_LIMIT);
  const widthRef = useRef<HTMLDivElement>(null);
  const { width = 0 } = useElementSize(widthRef, { includeWidth: true });
  const emptyStateRef = useEmptyStateFadeIn(items.length > 0);
  const handleRemove = useCallback(
    (productId: string) => removeItem(id, productId),
    [id, removeItem]
  );
  const handleLoadMore = useCallback(() => setLimit(prev => prev + FAVORITES_SHOW_LIMIT), []);

  /**
   * Renders the card of a product.
   * @param product The product.
   * @param item The entry of the list.
   * @returns The card, or nothing while the product is unknown.
   */
  const renderItem = (
    product: FavoritesProduct | null | undefined,
    item: FavoritesEntry
  ) => product && (
    <Item
      key={product.id}
      listId={id}
      product={product}
      notes={item.notes}
      quantity={item.quantity}
      addToCart={addToCart}
      removeItem={handleRemove}
    />
  );

  return (
    <>
      <div ref={widthRef} />
      <div className={classes.root}>
        {items.length === 0 ? (
          <span ref={emptyStateRef}>{i18n.text('favorites.empty')}</span>
        ) : (
          <ProductListTypeProvider type="favoritesList">
            {width > 0 && (
              <EntryList columns={getColumns(width)} className="engage__favorites__grid">
                {useGetFavoriteIdsPipeline
                  ? items.slice(0, limit).map(item => (
                    <ProductProvider productId={item.productId} key={item.productId}>
                      {({ product }) => renderItem(product, item)}
                    </ProductProvider>
                  ))
                  : items.map(item => renderItem(item.product, item))}
              </EntryList>
            )}
          </ProductListTypeProvider>
        )}
        {useGetFavoriteIdsPipeline && items.length > limit && (
          <Button
            color="secondary"
            fullWidth
            className={classes.loadMoreButton}
            onClick={handleLoadMore}
          >
            {i18n.text('favorites.load_more_button')}
          </Button>
        )}
      </div>
    </>
  );
};

export default FavoriteList;
