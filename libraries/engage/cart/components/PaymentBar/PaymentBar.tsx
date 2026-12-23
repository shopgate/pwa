import type { Ref } from 'react';
import { createPortal } from 'react-dom';
import { FooterBar } from '@shopgate/engage/components';
import type { FooterBarVariant } from '@shopgate/engage/settings/types/appSettings';
import PaymentBarContent from './PaymentBarContent';

export interface PaymentBarProps {
  visible?: boolean;
  showSeparator?: boolean;
  /** Without a variant the bar renders into the app footer as it always did. */
  variant?: FooterBarVariant | null;
  /** Space in px between a floating bar and a visible tab bar. */
  gap?: number;
  /** Smallest space in px between the button and the bottom of the screen. */
  minBottomSpace?: number;
  /** Class name for the bar, only applied with a variant. */
  className?: string;
  /** Ref of the bar content, only applied with a variant. */
  contentRef?: Ref<HTMLDivElement>;
  /** Scrolls to the summary. While it is set, the button does this instead of the checkout. */
  onShowSummary?: (() => void) | null;
}

/**
 * The cart payment bar component. Without a variant it renders as it always did. With a variant
 * it sits on top of the tab bar and only holds the button, so the totals have to be rendered in the
 * page via `PaymentBarTotals`.
 * @returns The payment bar.
 */
function PaymentBar({
  visible = true,
  showSeparator = false,
  variant = null,
  gap,
  minBottomSpace,
  className,
  contentRef,
  onShowSummary,
}: PaymentBarProps) {
  const domElement = document.getElementById('AppFooter');

  if (!visible || !domElement) {
    return null;
  }

  if (!variant) {
    return createPortal(<PaymentBarContent showSeparator={showSeparator} />, domElement);
  }

  return (
    <FooterBar
      variant={variant}
      gap={gap}
      minBottomSpace={minBottomSpace}
      className={className}
    >
      <PaymentBarContent
        ref={contentRef}
        embedded
        checkoutOnly
        onShowSummary={onShowSummary}
      />
    </FooterBar>
  );
}

export default PaymentBar;
