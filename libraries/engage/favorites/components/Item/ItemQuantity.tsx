import { useCallback, useEffect, useState } from 'react';
import { useAppSelector } from '@shopgate/engage/core/hooks';
import { getWishlistItemQuantityEnabled } from '@shopgate/engage/settings/selectors/shopSettings';
import { QuantityStepper } from '../../../product/components/QuantityStepper';

export interface ItemQuantityProps {
  quantity: number;
  onChange: (quantity: number) => void;
}

/**
 * The quantity of a favorites card. It renders nothing when the shop has no quantities on lists.
 * @returns The quantity stepper.
 */
const ItemQuantity = ({ quantity, onChange }: ItemQuantityProps) => {
  const isEnabled = useAppSelector(getWishlistItemQuantityEnabled);
  const [internalQuantity, setInternalQuantity] = useState(quantity);

  const handleChange = useCallback((newQuantity: number) => {
    setInternalQuantity(newQuantity);
    onChange(newQuantity);
  }, [onChange]);

  useEffect(() => {
    setInternalQuantity(quantity);
  }, [quantity]);

  if (!isEnabled) {
    return null;
  }

  return (
    <QuantityStepper
      value={internalQuantity}
      onChange={handleChange}
      className="engage__favorites__item__quantity"
    />
  );
};

export default ItemQuantity;
