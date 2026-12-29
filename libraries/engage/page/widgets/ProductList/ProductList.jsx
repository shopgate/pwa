import React, { useCallback } from 'react';
import { I18n } from '@shopgate/engage/components';
import { Button } from '@shopgate/engage/components/v2';
import { ProductGrid } from '@shopgate/engage/product/components';
import ProductGridPlaceholder from '@shopgate/engage/product/components/ProductGrid/ProductGridPlaceholder';
import { useWidgetProducts } from '@shopgate/engage/page/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import { useProductListWidget } from './hooks';
import WidgetHeadline from '../../components/WidgetHeadline';

const useStyles = makeStyles()(theme => ({
  root: {
    overflow: 'hidden',
  },
  loadMore: {
    textAlign: 'center',
    margin: theme.spacing(1, 0),
  },
  grid: {
    '&&': {
      marginTop: 0,
    },
  },
}));

/**
 * The ProductListWidget is used to display product lists.
 * @returns {JSX.Element}
 */
const ProductListWidget = () => {
  const { classes } = useStyles();

  const {
    productsSearchType,
    productsSearchValue,
    sort,
    productCount,
    showLoadMore,
    flags,
    showHeadline,
    headline,
    isPreview,
  } = useProductListWidget();

  const {
    fetchNext, hasNext, isFetching, isLoading, results, totalResultCount,
  } = useWidgetProducts({
    type: productsSearchType,
    value: productsSearchValue,
    limit: productCount,
    sort,
  });

  const handleFetchNext = useCallback((e) => {
    if (isPreview) {
      // Prevent unintended scroll effects when load more is clicked in preview.
      e.stopPropagation();
    }
    fetchNext();
  }, [fetchNext, isPreview]);

  if (!isLoading && !results.length) {
    return null;
  }

  return (
    <div className={classes.root}>
      {(showHeadline && headline) ? (
        <WidgetHeadline headline={headline} />
      ) : null}
      {isLoading ? (
        <ProductGridPlaceholder
          count={Math.min(productCount, totalResultCount || productCount)}
          flags={flags}
          className={classes.grid}
        />
      ) : (
        <ProductGrid
          products={results}
          flags={flags}
          scope="widgets"
          infiniteLoad={false}
          className={classes.grid}
        />
      )}
      { hasNext && showLoadMore && !isLoading && (
        <div className={classes.loadMore}>
          <Button
            variant="text"
            color="secondary"
            loading={isFetching}
            onClick={handleFetchNext}
          >
            <I18n.Text string="common.load_more" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProductListWidget;
