import {
  memo, useCallback, useMemo, useRef, useState,
} from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useStore } from 'react-redux';
import noop from 'lodash/noop';
import { MODAL_VARIANT_SELECT } from '@shopgate/pwa-ui-shared/Dialog/constants';
import Price from '@shopgate/pwa-ui-shared/Price';
import PriceStriked from '@shopgate/pwa-ui-shared/PriceStriked';
import Availability from '@shopgate/pwa-ui-shared/Availability';
import { messagesHaveErrors } from '@shopgate/pwa-common-commerce/cart/helpers';
import { updateFavorite } from '@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites';
import { openFavoritesCommentDialog } from '@shopgate/pwa-common-commerce/favorites/action-creators';
import {
  FAVORITES_ADD_TO_CART,
  FAVORITES_AVAILABILITY_TEXT,
  FAVORITES_PRODUCT_NAME,
  FAVORITES_PRODUCT_PRICE,
} from '@shopgate/pwa-common-commerce/favorites/constants/Portals';
import {
  ITEM_PATH,
  PriceInfo,
  ProductImage,
  ProductListEntryProvider,
} from '@shopgate/engage/product';
import { historyPush, showModal } from '@shopgate/engage/core/actions';
import { bin2hex, hasNewServices, i18n } from '@shopgate/engage/core/helpers';
import { useAppDispatch } from '@shopgate/engage/core/hooks';
import {
  EntryCard,
  Link as UntypedLink,
  SafeHtml,
  SurroundPortals,
  TextLink as UntypedTextLink,
  TrashOutlineIcon,
  Typography,
} from '@shopgate/engage/components';
import type { EntryCardHandle } from '@shopgate/engage/components';
import { IconButton } from '@shopgate/engage/components/v2';
import { makeIsRopeProductOrderable, getPreferredLocation } from '@shopgate/engage/locations';
import { broadcastLiveMessage } from '@shopgate/engage/a11y';
import { getWishlistMode } from '@shopgate/engage/settings/selectors/shopSettings';
import { WISHLIST_MODE_PERSIST_ON_ADD } from '@shopgate/engage/settings/constants/shopSettings';
import type { RootState } from '@shopgate/engage/core/types';
import { makeStyles } from '@shopgate/engage/styles';
import { AddToCartButton } from '../../../product/components/AddToCartButton';
import { VariantSelectSheet } from '../../../product/components/VariantSelectSheet';
import type { VariantSheetProduct } from '../../../product/components/VariantSelectSheet';
import {
  ADDED_FEEDBACK_DURATION, useAddToCartFeedback,
} from '../../../product/hooks/useAddToCartFeedback';
import type { CatalogProduct } from '../../../product/selectors/catalog';
import {
  FAVORITES_LIST_ITEM,
  FAVORITES_NOTES,
  FAVORITES_QUANTITY,
} from '../../constants/Portals';
import ItemCharacteristics from './ItemCharacteristics';
import ItemNotes from './ItemNotes';
import ItemQuantity from './ItemQuantity';

type LinkComponent = ComponentType<{
  href: string; className?: string; children?: ReactNode;
}>;

/** Product data that the card reads. */
export interface FavoritesProduct extends CatalogProduct {
  name: string;
  baseProductId?: string | null;
  availability?: { text: string; state: string } | null;
  characteristics?: { label: string; value: string }[] | null;
}

/** Result of an add to cart request as far as the card needs it. */
export type AddToCartRequest = Promise<{ messages?: { type?: string }[] } | undefined>;

/** What the list needs to know about a product to add it to the cart. */
type AddToCartProduct = Pick<CatalogProduct, 'id' | 'fulfillmentMethods'>;

export interface FavoriteItemProps {
  listId: string;
  product: FavoritesProduct;
  notes?: string;
  quantity?: number;
  addToCart: (product: AddToCartProduct, quantity: number) => AddToCartRequest;
  removeItem: (productId: string) => void;
}

const EMPTY_CHARACTERISTICS: { label: string; value: string }[] = [];

const useStyles = makeStyles()(theme => ({
  title: {
    '&&': {
      display: 'block',
      fontWeight: theme.typography.fontWeightMedium,
      lineHeight: 1.3,
      hyphens: 'auto',
    },
  },
  details: {
    marginTop: theme.spacing(0.5),
  },
  price: {
    justifyContent: 'flex-end',
  },
  priceInfo: {
    fontSize: theme.typography.caption.fontSize,
    lineHeight: 1.3,
    wordBreak: 'break-word',
  },
}));

/**
 * Checks whether a product can be ordered with the preferred location and fulfillment method.
 * @param state The application state.
 * @param productId The id of the product.
 * @returns False when the product page has to be used to choose another location or method.
 */
const isOrderableAtLocation = (state: RootState, productId: string) => {
  const location = getPreferredLocation(state, { productId });

  return makeIsRopeProductOrderable(
    () => location?.code,
    () => productId
  )(state, { productId }) !== false;
};

/**
 * The card of a product on a favorites list.
 * @returns The card.
 */
const FavoriteItem = ({
  listId, product, notes, quantity = 1, addToCart, removeItem,
}: FavoriteItemProps) => {
  const Link = UntypedLink as unknown as LinkComponent;
  const TextLink = UntypedTextLink as unknown as LinkComponent;
  const { classes, cx } = useStyles();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { id: productId } = product;
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isSheetMounted, setIsSheetMounted] = useState(false);
  const { state: addState, track } = useAddToCartFeedback();
  const cardRef = useRef<EntryCardHandle>(null);

  const hasVariants = !!product.flags?.hasVariants;
  const isBaseProduct = product.baseProductId === null || hasVariants;
  const isDisabled = !product.stock?.orderable && !hasVariants;
  const currency = product.price?.currency || 'EUR';
  const price = product.price?.unitPrice || 0;
  const strikePrice = product.price?.unitPriceStriked;
  const hasStrikePrice = typeof strikePrice === 'number' && strikePrice > price;
  const characteristics = product.characteristics ?? EMPTY_CHARACTERISTICS;
  const href = `${ITEM_PATH}/${bin2hex(productId)}`;
  const deleteLabel = i18n.text('favorites.remove');

  const handleDeleted = useCallback(() => removeItem(productId), [productId, removeItem]);

  const handleRemove = useCallback(() => {
    if (cardRef.current) {
      cardRef.current.remove();
    } else {
      handleDeleted();
    }
  }, [handleDeleted]);

  const handleOpenComment = useCallback(() => {
    dispatch(openFavoritesCommentDialog(productId, listId));
  }, [dispatch, listId, productId]);

  const handleChangeQuantity = useCallback((newQuantity: number) => {
    dispatch(updateFavorite(productId, listId, newQuantity, notes));
  }, [dispatch, listId, notes, productId]);

  const addProduct = useCallback((selected: AddToCartProduct, selectedQuantity: number) => {
    const params = { count: selectedQuantity };
    broadcastLiveMessage('product.adding_item', { params });
    const request = addToCart(selected, selectedQuantity);

    track(request, () => broadcastLiveMessage('product.item_added', { params }));

    if (getWishlistMode(store.getState()) !== WISHLIST_MODE_PERSIST_ON_ADD) {
      request.then((result) => {
        if (!messagesHaveErrors(result?.messages)) {
          setTimeout(handleRemove, ADDED_FEEDBACK_DURATION);
        }
      }).catch(noop);
    }

    return request;
  }, [addToCart, handleRemove, store, track]);

  const handleAddToCart = useCallback(() => {
    if (addState !== 'idle') {
      return false;
    }

    if (hasVariants) {
      if (!product.flags?.hasOptions) {
        setIsSheetMounted(true);
        setIsSheetOpen(true);
        return false;
      }

      dispatch(showModal({
        title: null,
        type: MODAL_VARIANT_SELECT,
        message: 'favorites.modal.message',
        confirm: 'favorites.modal.confirm',
        dismiss: 'common.cancel',
        params: { productId },
      }));
      return false;
    }

    if (product.flags?.hasOptions
      || (hasNewServices() && !isOrderableAtLocation(store.getState(), productId))) {
      dispatch(historyPush({ pathname: href }));
      return false;
    }

    return addProduct(product, quantity);
  }, [
    addProduct, addState, dispatch, hasVariants, href, product, productId, quantity, store,
  ]);

  const handleSheetAddToCart = useCallback((
    variant: VariantSheetProduct,
    variantQuantity: number
  ) => {
    setIsSheetOpen(false);

    return addProduct({
      ...variant,
      fulfillmentMethods: variant.fulfillmentMethods || product.fulfillmentMethods,
    }, variantQuantity);
  }, [addProduct, product.fulfillmentMethods]);

  const closeSheet = useCallback(() => setIsSheetOpen(false), []);

  const portalProps = useMemo(() => ({
    availability: product.availability,
    characteristics,
    id: productId,
    name: product.name,
    price,
    listId,
  }), [characteristics, listId, price, product.availability, product.name, productId]);

  const ctaPortalProps = useMemo(() => ({
    isLoading: false,
    noShadow: false,
    listId,
    isBaseProduct,
    isDisabled,
    productId,
    handleRemoveFromCart: handleRemove,
    handleAddToCart,
  }), [handleAddToCart, handleRemove, isBaseProduct, isDisabled, listId, productId]);

  return (
    <ProductListEntryProvider productId={productId}>
      <SurroundPortals portalName={FAVORITES_LIST_ITEM} portalProps={{ ...product }}>
        <EntryCard
          ref={cardRef}
          className="engage__favorites__item"
          onDelete={handleDeleted}
          deleteLabel={deleteLabel}
          image={(
            <div className="engage__favorites__item__image-container" aria-hidden>
              <Link href={href}>
                <ProductImage
                  className="engage__favorites__item__image"
                  src={product.featuredImageBaseUrl}
                  context="list"
                />
              </Link>
            </div>
          )}
          action={(
            <IconButton
              aria-label={deleteLabel}
              onClick={handleRemove}
              className="engage__favorites__item__remove"
            >
              <TrashOutlineIcon />
            </IconButton>
          )}
          quantity={(
            <SurroundPortals portalName={FAVORITES_QUANTITY} portalProps={portalProps}>
              <ItemQuantity quantity={quantity} onChange={handleChangeQuantity} />
            </SurroundPortals>
          )}
          price={(
            <SurroundPortals portalName={FAVORITES_PRODUCT_PRICE} portalProps={portalProps}>
              {hasStrikePrice && <PriceStriked value={strikePrice} currency={currency} />}
              <Price
                currency={currency}
                discounted={hasStrikePrice}
                unitPrice={price}
                className={classes.price}
              />
              <PriceInfo product={product} currency={currency} className={classes.priceInfo} />
            </SurroundPortals>
          )}
          button={(
            <SurroundPortals portalName={FAVORITES_ADD_TO_CART} portalProps={ctaPortalProps}>
              <AddToCartButton
                onClick={handleAddToCart}
                state={addState}
                disabled={isDisabled}
                fullWidth
                aria-label={`${i18n.text('product.add_to_cart')}: ${product.name}`}
                className="ui-shared__add-to-cart-button engage__favorites__item__add-to-cart"
              />
            </SurroundPortals>
          )}
          note={(
            <SurroundPortals portalName={FAVORITES_NOTES} portalProps={portalProps}>
              <ItemNotes notes={notes} onClick={handleOpenComment} />
            </SurroundPortals>
          )}
        >
          <div className="engage__favorites__item__info-container">
            <SurroundPortals portalName={FAVORITES_PRODUCT_NAME} portalProps={portalProps}>
              <TextLink href={href} className="engage__favorites__item__title-container">
                <SafeHtml
                  as={Typography}
                  component="span"
                  html={product.name}
                  className={cx(classes.title, 'engage__favorites__item__title')}
                />
              </TextLink>
            </SurroundPortals>
            <div className={classes.details}>
              <ItemCharacteristics characteristics={characteristics} />
              <SurroundPortals portalName={FAVORITES_AVAILABILITY_TEXT} portalProps={portalProps}>
                <Availability
                  text={product.availability?.text ?? ''}
                  state={product.availability?.state}
                  showWhenAvailable
                />
              </SurroundPortals>
            </div>
          </div>
        </EntryCard>
      </SurroundPortals>
      {hasVariants && isSheetMounted && (
        <VariantSelectSheet
          productId={productId}
          isOpen={isSheetOpen}
          onClose={closeSheet}
          onAddToCart={handleSheetAddToCart}
          initialQuantity={quantity}
        />
      )}
    </ProductListEntryProvider>
  );
};

export default memo(FavoriteItem);
