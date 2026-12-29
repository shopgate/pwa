import { memo } from 'react';
import type { ComponentType, ReactNode } from 'react';
import isEqual from 'lodash/isEqual';
import { SurroundPortals } from '@shopgate/engage/components';
import { ProductListEntryProvider } from '@shopgate/engage/product';
import {
  CART_ITEM_TYPE_COUPON,
  CART_ITEM_TYPE_PRODUCT,
} from '@shopgate/pwa-common-commerce/cart/constants';
import { CART_ITEM } from '@shopgate/pwa-common-commerce/cart/constants/Portals';
import UntypedCartItemProvider from '../CartItem/CartItemProvider';
import CartItemProductProvider from '../CartItem/CartItemProductProvider';
import CartCouponCard from './CartCouponCard';
import type { CartCouponCardProps } from './CartCouponCard';
import CartProductCard from './CartProductCard';

const CartItemProvider = UntypedCartItemProvider as unknown as ComponentType<{
  cartItem: unknown; children?: ReactNode;
}>;

export interface CartCardProps {
  item: {
    id: string;
    type: string;
    product?: { id: string };
    coupon?: CartCouponCardProps['coupon'];
    messages?: CartCouponCardProps['messages'];
  };
  /** Called when the quantity field gains or loses focus. */
  onFocus?: (isFocused: boolean) => void;
}

/**
 * The card of a product or a coupon in the cart.
 * @returns The card, or null for other types of cart items.
 */
const CartCard = ({ item, onFocus }: CartCardProps) => {
  if (item.type === CART_ITEM_TYPE_PRODUCT && item.product) {
    return (
      <CartItemProvider cartItem={item}>
        <ProductListEntryProvider productId={item.product.id}>
          <SurroundPortals portalName={CART_ITEM} portalProps={{ item }}>
            <CartItemProductProvider cartItem={item} onFocus={onFocus}>
              <CartProductCard />
            </CartItemProductProvider>
          </SurroundPortals>
        </ProductListEntryProvider>
      </CartItemProvider>
    );
  }

  if (item.type === CART_ITEM_TYPE_COUPON && item.coupon) {
    return (
      <SurroundPortals portalName={CART_ITEM} portalProps={{ item }}>
        <CartCouponCard id={item.id} coupon={item.coupon} messages={item.messages} />
      </SurroundPortals>
    );
  }

  return null;
};

export default memo(CartCard, isEqual);
