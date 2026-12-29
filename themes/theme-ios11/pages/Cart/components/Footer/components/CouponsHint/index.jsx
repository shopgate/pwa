import React from 'react';
import { I18n, Typography } from '@shopgate/engage/components';

/**
 * The CouponsHint components
 * @returns {JSX}
 */
const CouponsHint = () => (
  <Typography variant="caption" display="block" align="left">
    <I18n.Text string="cart.coupons_not_supported" />
  </Typography>
);

export default CouponsHint;
