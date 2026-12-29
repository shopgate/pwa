import { useCallback, useMemo, useRef } from 'react';
import type { ComponentType } from 'react';
import {
  EntryCard,
  SurroundPortals,
  TrashOutlineIcon,
} from '@shopgate/engage/components';
import type { EntryCardHandle, EntryCardProps } from '@shopgate/engage/components';
import { IconButton } from '@shopgate/engage/components/v2';
import { useAppDispatch, useAppSelector } from '@shopgate/engage/core/hooks';
import { i18n } from '@shopgate/engage/core/helpers';
import { CART_ITEM_TYPE_COUPON } from '@shopgate/pwa-common-commerce/cart/constants';
import {
  CART_ITEM_COUPON_CODE,
  CART_ITEM_IMAGE,
  CART_ITEM_NAME,
  CART_ITEM_PRICE,
} from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import { getCurrency } from '@shopgate/pwa-common-commerce/cart/selectors';
import { makeStyles } from '@shopgate/engage/styles';
import { removeCartCoupon } from '../../actions/removeWithUndo';
import { CartItemCouponCode } from '../CartItem/CartItemCouponCode';
import { CartItemCouponFreeShipping } from '../CartItem/CartItemCouponFreeShipping';
import { CartItemCouponIcon } from '../CartItem/CartItemCouponIcon';
import { CartItemCouponPrice as UntypedCouponPrice } from '../CartItem/CartItemCouponPrice';

const CouponPrice = UntypedCouponPrice as unknown as ComponentType<{
  currency: string; savedPrice: { value: number };
}>;

export interface CartCouponCardProps {
  id: string;
  coupon: {
    code: string;
    label?: string;
    freeShipping?: boolean;
    savedPrice?: { type: string; value: number };
  };
  messages?: EntryCardProps['messages'];
}

const useStyles = makeStyles()(theme => ({
  title: {
    fontWeight: theme.typography.fontWeightMedium,
    lineHeight: 1.3,
    hyphens: 'auto',
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    minHeight: 64,
    fontSize: 44,
    color: theme.palette.primary.main,
  },
  code: {
    marginTop: theme.spacing(0.5),
    fontSize: theme.typography.body2.fontSize,
    color: theme.palette.text.secondary,
  },
  price: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
}));

/**
 * The card of a coupon in the cart.
 * @returns The card.
 */
const CartCouponCard = ({ id, coupon, messages = [] }: CartCouponCardProps) => {
  const { classes } = useStyles();
  const dispatch = useAppDispatch();
  const currency: string = useAppSelector(getCurrency);
  const cardRef = useRef<EntryCardHandle>(null);
  const deleteLabel = i18n.text('cart.delete_coupon');
  const {
    code, label, freeShipping, savedPrice,
  } = coupon;

  const portalProps = useMemo(() => ({
    cartItemId: id,
    type: CART_ITEM_TYPE_COUPON,
    editable: true,
  }), [id]);

  const handleRemove = useCallback(() => {
    cardRef.current?.remove();
  }, []);

  const handleDelete = useCallback(() => {
    dispatch(removeCartCoupon(code, id));
  }, [code, dispatch, id]);

  return (
    <EntryCard
      ref={cardRef}
      className="theme__cart__coupon-card"
      animateEntry
      onDelete={handleDelete}
      deleteLabel={deleteLabel}
      messages={messages}
      image={(
        <div className={classes.icon} aria-hidden>
          <SurroundPortals portalName={CART_ITEM_IMAGE} portalProps={portalProps}>
            <CartItemCouponIcon />
          </SurroundPortals>
        </div>
      )}
      action={(
        <IconButton
          aria-label={deleteLabel}
          onClick={handleRemove}
          data-test-id="deleteCoupon"
        >
          <TrashOutlineIcon />
        </IconButton>
      )}
      price={(
        <div className={classes.price}>
          <CartItemCouponFreeShipping freeShipping={!!freeShipping} />
          {savedPrice && savedPrice.value > 0 && (
            <SurroundPortals portalName={CART_ITEM_PRICE} portalProps={portalProps}>
              <CouponPrice currency={currency} savedPrice={savedPrice} />
            </SurroundPortals>
          )}
        </div>
      )}
    >
      <div className={classes.title}>
        <SurroundPortals portalName={CART_ITEM_NAME} portalProps={portalProps}>
          {label || i18n.text('cart.default_coupon_label')}
        </SurroundPortals>
      </div>
      <div className={classes.code}>
        <SurroundPortals portalName={CART_ITEM_COUPON_CODE} portalProps={portalProps}>
          <CartItemCouponCode value={code} />
        </SurroundPortals>
      </div>
    </EntryCard>
  );
};

export default CartCouponCard;
