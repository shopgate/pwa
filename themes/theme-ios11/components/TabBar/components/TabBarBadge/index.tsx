import { useLayoutEffect, useRef } from 'react';
import { useReduceMotion } from '@shopgate/engage/a11y/hooks';
import { Badge } from '@shopgate/engage/components';
import type { BadgeProps } from '@shopgate/engage/components/Badge';
import { makeStyles } from '@shopgate/engage/styles';
import { BADGE } from '../../motion';

const CENTERED = 'translateX(-50%)';

const useStyles = makeStyles()(theme => ({
  root: {
    position: 'absolute',
    borderRadius: theme.components.tabBar.badgeBorderRadius,
    top: theme.components.tabBar.badgeTop,
    transform: CENTERED,
    left: theme.components.tabBar.badgeLeft,
  },
}));

/**
 * The props of a tab badge.
 */
type Props = Pick<BadgeProps, 'count' | 'max' | 'showCount' | 'className'>;

/**
 * Lets the badge pop when its count changes. Changes before the first touch are skipped, since the
 * counts are still loading then.
 * @param count The count of the badge.
 * @returns The ref for the badge.
 */
const usePop = (count: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const previousCountRef = useRef(count);
  const reduceMotion = useReduceMotion();

  useLayoutEffect(() => {
    const previousCount = previousCountRef.current;
    previousCountRef.current = count;

    if (
      count === previousCount
      || reduceMotion
      || navigator.userActivation?.hasBeenActive === false
    ) {
      return;
    }

    ref.current?.animate?.({
      transform: [previousCount ? 1 : 0, BADGE.scale, 1].map(scale => `${CENTERED} scale(${scale})`),
      offset: [0, BADGE.peak, 1],
      easing: BADGE.easing,
    }, BADGE.duration);
  }, [count, reduceMotion]);

  return ref;
};

/**
 * A badge in the position of the tab bar badges, on the icon of a tab.
 * @param props The component props.
 * @param props.className Classes after the position class, e.g. the stable class of the tab.
 * @returns The badge, or nothing while the count is 0.
 */
const TabBarBadge = ({ className, ...badgeProps }: Props) => {
  const { classes, cx } = useStyles();
  const ref = usePop(badgeProps.count);

  return (
    <Badge
      {...badgeProps}
      ref={ref}
      className={cx(classes.root, 'theme__tab-bar__badge', className)}
    />
  );
};

export default TabBarBadge;
