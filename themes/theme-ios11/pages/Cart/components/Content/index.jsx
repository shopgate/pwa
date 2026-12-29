import React, {
  useMemo, useCallback, useEffect, useRef,
} from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { LoadingContext } from '@shopgate/pwa-common/providers/';
import {
  getCartConfig,
  sortCartItems,
  CART_PATH,
  CART_ITEM_LIST,
  PaymentBar,
  CartContext,
} from '@shopgate/engage/cart';
import { CartCard } from '@shopgate/engage/cart/components/CartCard';
import { FreeShippingBar } from '@shopgate/engage/cart/components/FreeShippingBar';
import { EntryList, MessageBar, SurroundPortals } from '@shopgate/engage/components';
import { BackBar } from 'Components/AppBar/presets';
import { useElementSize, useEmptyStateFadeIn } from '@shopgate/engage/core/hooks';
import { ProductListTypeProvider } from '@shopgate/engage/product';
import { makeStyles, getBarClearance } from '@shopgate/engage/styles';
import { getCartPaymentBarSettings } from '@shopgate/engage/settings/selectors/appSettings';
import { useFooterBarLayout, useSideBar } from '../../../../components/TabBar/hooks';
import Empty from '../Empty';
import Footer from '../Footer';
import Summary, { SUMMARY_WIDTH } from '../Summary';
import connect from './connector';
import { useSummaryButton } from './useSummaryButton';

const WIDE_MIN_WIDTH = 600;
const SIDEBAR_MIN_WIDTH = 840;
const SIDEBAR_WIDTH = 300;
const SIDE_BAR_BOTTOM_SPACE = 24;

const useStyles = makeStyles()((theme) => {
  const summaryOffset = `calc(100% - ${SUMMARY_WIDTH}px - ${theme.spacing(2)}px)`;

  return {
    columns: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr)',
      alignItems: 'start',
      rowGap: theme.spacing(1.5),
      padding: theme.spacing(1.5, 2, 3),
      overflowAnchor: 'none',
      '&[data-layout="wide"] > .theme__cart__summary': {
        maxWidth: SUMMARY_WIDTH,
        justifySelf: 'end',
      },
      '&[data-layout="sidebar"]': {
        gridTemplateColumns: `minmax(0, 1fr) ${SIDEBAR_WIDTH}px`,
        columnGap: theme.spacing(3),
      },
    },
    wideBar: {
      '&&[data-variant="floating"]': {
        paddingLeft: `max(${theme.spacing(2)}px, calc(${summaryOffset} - ${getBarClearance(theme.layout, 'bottomBar', 'left')} - ${getBarClearance(theme.layout, 'bottomBar', 'right')}))`,
      },
      '&&[data-variant="fixed"] .theme__cart__payment-bar': {
        paddingLeft: `calc(${summaryOffset} - ${theme.spacing(1)}px)`,
        paddingRight: theme.spacing(1),
      },
    },
  };
});

/**
 * Finds the layout for the available width.
 * @param {number} width The width of the page content in px.
 * @returns {"narrow"|"wide"|"sidebar"}
 */
const getLayout = (width) => {
  if (width >= SIDEBAR_MIN_WIDTH) {
    return 'sidebar';
  }

  return width >= WIDE_MIN_WIDTH ? 'wide' : 'narrow';
};

const config = getCartConfig();

/**
 * The cart content container component.
 * @param {Object} props The component props.
 * @returns {JSX.Element}
 */
function CartContent(props) {
  const {
    cartItems, messages, isUserLoggedIn, currency, flags, hasPromotionCoupons, isDirectShipOnly,
  } = props;
  const { classes, cx } = useStyles();
  const contentRef = useRef(null);
  const { width: contentWidth } = useElementSize(contentRef, { includeWidth: true });
  const layout = getLayout(contentWidth);
  const hasSidebar = layout === 'sidebar';
  const [isPaymentBarVisible, setIsPaymentBarVisible] = React.useState(true);
  const { isLoading: getIsLoading } = React.useContext(LoadingContext);
  const isMountedRef = useRef(true);
  const cartRef = useRef(null);
  const totalsRef = useRef(null);
  const headlineRef = useRef(null);
  const barRef = useRef(null);
  const { variant: configuredVariant } = useSelector(getCartPaymentBarSettings);
  const paymentBarLayout = useFooterBarLayout(configuredVariant);
  const hasSideTabBar = !!useSideBar();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const isLoading = getIsLoading(CART_PATH);
  const hasItems = (cartItems.length > 0);
  const emptyStateRef = useEmptyStateFadeIn(hasItems);
  const hasMessages = (messages.length > 0);
  const cartItemsSorted = useMemo(() => sortCartItems(cartItems), [cartItems]);
  const showSummary = useSummaryButton({
    cartRef,
    totalsRef,
    headlineRef,
    barRef,
    enabled: hasItems && !hasSidebar && isPaymentBarVisible,
  });

  /**
   * Toggles the visibility of the payment bar.
   * It's called when the QuantityPicker or CouponField is focused or blurred.
   * @param {boolean} isHidden Tells if the payment bar is hidden or not.
   */
  const togglePaymentBar = useCallback((isHidden) => {
    if (!isMountedRef.current) {
      return;
    }
    setIsPaymentBarVisible(!isHidden);
  }, []);

  const contextValue = useMemo(() => ({
    currency,
    config,
    isUserLoggedIn,
    isLoading,
    flags,
    hasPromotionCoupons,
    isDirectShipOnly,
  }), [currency, isUserLoggedIn, isLoading, flags, hasPromotionCoupons, isDirectShipOnly]);

  return (
    <CartContext.Provider value={contextValue}>
      <BackBar title="titles.cart" />
      <div ref={contentRef} />
      <div>
        {hasMessages && (
          <MessageBar messages={messages} />
        )}
        {hasItems && (
          <div
            ref={cartRef}
            className={cx(classes.columns, 'theme__cart__columns')}
            data-layout={layout}
          >
            <div className="theme__cart__items">
              <FreeShippingBar />
              <ProductListTypeProvider type="cart">
                <SurroundPortals portalName={CART_ITEM_LIST}>
                  <EntryList className="theme__cart__item-list" largeImages={layout !== 'narrow'}>
                    {cartItemsSorted.map(cartItem => (
                      <CartCard key={cartItem.id} item={cartItem} onFocus={togglePaymentBar} />
                    ))}
                  </EntryList>
                </SurroundPortals>
              </ProductListTypeProvider>
            </div>
            <Summary
              sidebar={hasSidebar}
              headlineRef={headlineRef}
              totalsRef={totalsRef}
              onCouponFocus={togglePaymentBar}
            />
          </div>
        )}
        {hasItems && !hasSidebar && (
          <PaymentBar
            visible={isPaymentBarVisible}
            variant={paymentBarLayout.variant}
            gap={paymentBarLayout.gap}
            minBottomSpace={hasSideTabBar ? SIDE_BAR_BOTTOM_SPACE : undefined}
            className={layout === 'wide' ? classes.wideBar : undefined}
            contentRef={barRef}
            onShowSummary={showSummary}
          />
        )}
        {hasMessages && !hasItems && <Footer />}
      </div>
      {(!isLoading && !hasItems) && (
        <Empty ref={emptyStateRef} />
      )}
    </CartContext.Provider>
  );
}

CartContent.propTypes = {
  isUserLoggedIn: PropTypes.bool.isRequired,
  cartItems: PropTypes.arrayOf(PropTypes.shape()),
  currency: PropTypes.string,
  flags: PropTypes.shape(),
  hasPromotionCoupons: PropTypes.bool,
  isDirectShipOnly: PropTypes.bool,
  messages: PropTypes.arrayOf(PropTypes.shape()),
};

CartContent.defaultProps = {
  currency: null,
  cartItems: [],
  flags: {},
  messages: [],
  hasPromotionCoupons: false,
  isDirectShipOnly: false,
};

export default connect(React.memo(CartContent));
