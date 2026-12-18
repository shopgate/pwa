import React, { useRef } from 'react';
import PropTypes from 'prop-types';
import { useSlideOut } from '@shopgate/engage/core/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import Item from '../Item';

const useStyles = makeStyles()(theme => ({
  root: {
    [theme.breakpoints.up('md')]: {
      display: 'flex',
      flexDirection: 'column',
    },
  },
  divider: {
    height: 1,
    width: 'calc(100% + 32px)',
    backgroundColor: theme.components.separatorLine.borderColor,
    marginLeft: -16,
    marginRight: -16,
    marginBottom: 16,
    [theme.breakpoints.up('md')]: {
      display: 'none',
    },
  },
}));

/**
 * Wrapper around the Item component to simplify item rendering based on the two different "items"
 * lists within ListItemContent.
 * @param {Object} props The component props
 * @returns {JSX.Element}
 */
const ListItemWrapper = ({
  listId,
  product,
  notes,
  quantity,
  addToCart,
  removeItem,
  items,
  index,
}) => {
  const { classes } = useStyles();
  const rowRef = useRef(null);
  const slideOut = useSlideOut();

  return (
    <div ref={rowRef} className={classes.root}>
      <Item
        product={product}
        notes={notes}
        quantity={quantity}
        listId={listId}
        productId={product.id}
        addToCart={(e, variant, variantQuantity) => {
          if (e) {
            e.preventDefault();
            e.stopPropagation();
          }
          const item = variant ? {
            ...variant,
            fulfillmentMethods: variant.fulfillmentMethods || product.fulfillmentMethods,
          } : product;
          return addToCart(item, variantQuantity ?? quantity, product.id);
        }}
        remove={(e) => {
          e.preventDefault();
          e.stopPropagation();
          slideOut(rowRef.current);
          removeItem(product.id);
        }}
      />
      {(index === items.length - 1) ? null : <div className={classes.divider} />}
    </div>
  );
};

ListItemWrapper.propTypes = {
  addToCart: PropTypes.func.isRequired,
  index: PropTypes.number.isRequired,
  items: PropTypes.arrayOf(PropTypes.shape()).isRequired,
  listId: PropTypes.string.isRequired,
  product: PropTypes.shape().isRequired,
  removeItem: PropTypes.func.isRequired,
  notes: PropTypes.string,
  quantity: PropTypes.number,
};

ListItemWrapper.defaultProps = {
  notes: undefined,
  quantity: 1,
};

export default ListItemWrapper;
