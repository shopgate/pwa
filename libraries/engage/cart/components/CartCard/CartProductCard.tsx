import { useCallback, useMemo } from 'react';
import type { ComponentType, FocusEvent, ReactNode } from 'react';
import {
  ConditionalWrapper,
  EntryCard,
  Link as UntypedLink,
  ProductProperties,
  SurroundPortals,
  TextLink as UntypedTextLink,
  TrashOutlineIcon,
} from '@shopgate/engage/components';
import type { EntryCardHandle, EntryCardProps } from '@shopgate/engage/components';
import { IconButton } from '@shopgate/engage/components/v2';
import { bin2hex, i18n } from '@shopgate/engage/core/helpers';
import {
  ITEM_PATH, PriceInfo, ProductImage, ProductName, QuantityStepper,
} from '@shopgate/engage/product';
import {
  CART_ITEM_CONTEXT_MENU,
  CART_ITEM_IMAGE,
  CART_ITEM_LINK,
  CART_ITEM_NAME,
  CART_ITEM_PROPERTIES,
  CART_ITEM_QUANTITY_PICKER,
} from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import { makeStyles } from '@shopgate/engage/styles';
import { useCartItemProduct } from '../CartItem/CartItem.hooks';
import PriceList from '../CartItem/CartItemProductPriceList';
import { CartItemQuantityPicker } from '../CartItem/CartItemQuantityPicker';
import UntypedSubstitution from '../CartItem/CartItemSubstitution';

const MAX_QUANTITY = 9999;

const Link = UntypedLink as unknown as ComponentType<{
  href: string; children?: ReactNode;
}>;
const TextLink = UntypedTextLink as unknown as ComponentType<{
  href: string; children?: ReactNode;
}>;
const Substitution = UntypedSubstitution as unknown as ComponentType<{ editable?: boolean }>;

/** The part of the cart item context that the card reads. */
interface CartItemProductContext {
  type: string;
  cartItemId: string;
  cartItem: { quantity: number; appliedPromotions?: unknown[] };
  product: {
    id: string;
    name: string;
    properties?: { label: string; value: string }[];
    unit?: string;
    hasCatchWeight?: boolean;
    featuredImageUrl?: string;
    featuredImageBaseUrl?: string;
  };
  currency: string;
  messages: EntryCardProps['messages'];
  cardRef: { current: EntryCardHandle | null };
  editMode: boolean;
  isLinkable: boolean;
  allowQuantityChange: boolean;
  handleRemove: () => void;
  handleDeleted: () => void;
  handleUpdate: (quantity: number) => void;
  toggleEditMode: (isEnabled: boolean) => void;
}

const useStyles = makeStyles()(theme => ({
  title: {
    fontWeight: theme.typography.fontWeightMedium,
    lineHeight: 1.3,
    hyphens: 'auto',
  },
  priceInfo: {
    fontSize: theme.typography.caption.fontSize,
    lineHeight: 1.3,
    wordBreak: 'break-word',
  },
  properties: {
    marginTop: theme.spacing(0.5),
    fontSize: theme.typography.body2.fontSize,
    lineHeight: 1.3,
    color: theme.palette.text.secondary,
    '&:empty': {
      display: 'none',
    },
  },
}));

/**
 * The card of a product in the cart. It needs the context of the cart item product provider.
 * @returns The card.
 */
const CartProductCard = () => {
  const { classes } = useStyles();
  const context = useCartItemProduct() as CartItemProductContext;
  const {
    allowQuantityChange,
    cardRef,
    cartItem,
    currency,
    editMode,
    handleDeleted,
    handleRemove,
    handleUpdate,
    isLinkable,
    messages,
    product,
    toggleEditMode,
  } = context;
  const { quantity, appliedPromotions } = cartItem;
  const href = `${ITEM_PATH}/${bin2hex(product.id)}`;
  const deleteLabel = i18n.text('cart.remove');

  const portalProps = useMemo(() => ({
    context: {
      type: context.type,
      cartItemId: context.cartItemId,
      product: context.product,
    },
    ...context,
    quantity,
    handleDelete: handleRemove,
  }), [context, handleRemove, quantity]);

  const handleFocus = useCallback((event: FocusEvent) => {
    if (event.target instanceof HTMLInputElement) {
      toggleEditMode(true);
    }
  }, [toggleEditMode]);

  const handleBlur = useCallback((event: FocusEvent) => {
    if (event.target instanceof HTMLInputElement) {
      toggleEditMode(false);
    }
  }, [toggleEditMode]);

  return (
    <EntryCard
      ref={cardRef}
      className="theme__cart__product"
      onDelete={handleDeleted}
      deleteLabel={deleteLabel}
      messages={messages}
      image={(
        <div aria-hidden>
          <ConditionalWrapper
            condition={isLinkable}
            wrapper={(children: ReactNode) => <Link href={href}>{children}</Link>}
          >
            <SurroundPortals portalName={CART_ITEM_IMAGE} portalProps={portalProps}>
              <ProductImage
                context="list"
                src={product.featuredImageBaseUrl || product.featuredImageUrl}
              />
            </SurroundPortals>
          </ConditionalWrapper>
        </div>
      )}
      action={(
        <SurroundPortals
          portalName={CART_ITEM_CONTEXT_MENU}
          portalProps={{
            context,
            handleRemove,
            toggleEditMode,
          }}
        >
          <IconButton
            aria-label={deleteLabel}
            onClick={handleRemove}
            className="engage__cart__item__remove"
            data-test-id="cartItemRemove"
          >
            <TrashOutlineIcon />
          </IconButton>
        </SurroundPortals>
      )}
      quantity={allowQuantityChange && (
        <SurroundPortals portalName={CART_ITEM_QUANTITY_PICKER} portalProps={portalProps}>
          {product.unit && product.hasCatchWeight ? (
            <CartItemQuantityPicker
              unit={product.unit}
              hasCatchWeight={product.hasCatchWeight}
              quantity={quantity}
              editMode={editMode}
              onChange={handleUpdate}
              onToggleEditMode={toggleEditMode}
            />
          ) : (
            <div onFocus={handleFocus} onBlur={handleBlur}>
              <QuantityStepper
                value={quantity}
                onChange={handleUpdate}
                max={MAX_QUANTITY}
                commitOnBlur
                className="theme__cart__product__quantity-picker"
              />
            </div>
          )}
        </SurroundPortals>
      )}
      price={(
        <>
          <PriceList isSubtotal showLabels={!!appliedPromotions?.length} />
          <PriceInfo product={product} currency={currency} className={classes.priceInfo} />
        </>
      )}
      note={<Substitution editable />}
    >
      <SurroundPortals portalName={CART_ITEM_LINK} portalProps={portalProps}>
        <ConditionalWrapper
          condition={isLinkable}
          wrapper={(children: ReactNode) => <TextLink href={href}>{children}</TextLink>}
        >
          <ProductName
            name={product.name}
            className={classes.title}
            portalName={CART_ITEM_NAME}
            portalProps={{ ...context }}
            testId={product.name}
            ellipsis={false}
          />
        </ConditionalWrapper>
      </SurroundPortals>
      <div className={classes.properties}>
        <SurroundPortals portalName={CART_ITEM_PROPERTIES} portalProps={portalProps}>
          <ProductProperties properties={product.properties} lineClamp={2} />
        </SurroundPortals>
      </div>
    </EntryCard>
  );
};

export default CartProductCard;
