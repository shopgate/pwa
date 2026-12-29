import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { CartTotalLine } from '@shopgate/engage/components';
import { keyframes, makeStyles } from '@shopgate/engage/styles';

export interface AnimatedTotalLineProps {
  children: ReactNode;
  className?: string | null;
  isDisabled?: boolean;
  /** Whether the list of the line was already on screen before the current render. */
  isListShown: { current: boolean };
  type?: string;
}

const enter = keyframes({
  from: {
    maxHeight: 0,
    opacity: 0,
  },
  to: {
    maxHeight: 48,
    opacity: 1,
  },
});

const useStyles = makeStyles({ name: 'AnimatedTotalLine' })({
  entering: {
    animation: `${enter} 350ms ease`,
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
});

/**
 * A line of the cart totals that appears with a short animation when it is added later.
 * @returns The line.
 */
export const AnimatedTotalLine = ({
  children, className, isDisabled, isListShown, type,
}: AnimatedTotalLineProps) => {
  const { classes, cx } = useStyles();
  const [isEntering] = useState(() => isListShown.current);

  return (
    <CartTotalLine
      isDisabled={isDisabled}
      type={type}
      className={cx(className, { [classes.entering]: isEntering })}
    >
      {children as ReactElement}
    </CartTotalLine>
  );
};
