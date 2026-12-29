import { useCallback } from 'react';
import type { ComponentType } from 'react';
import { useSelector } from 'react-redux';
import { AppBarIOS as AppBar, Badge, SurroundPortals } from '@shopgate/engage/components';
import { APP_BAR_ACTION, APP_BAR_CART_BUTTON } from '@shopgate/engage/core/constants';
import { i18n } from '@shopgate/engage/core/helpers';
import { NavigationAction } from '@shopgate/engage/navigation';
import type { ResolvedNavigationAction } from '@shopgate/engage/navigation';
import { CORE_NAVIGATION_ACTIONS } from '@shopgate/engage/navigation/actions';
import { getExtensionButtonLabel, getNavigationActionBadge } from '@shopgate/engage/navigation/helpers';
import { getExtensionActionMeta } from '@shopgate/engage/navigation/registry';
import { getShowWishlistItemsCountBadge } from '@shopgate/engage/settings/selectors/shopSettings';
import type {
  AppBarButtonSlot,
  NavigationActionSettings,
} from '@shopgate/engage/settings/types/appSettings';
import { makeStyles } from '@shopgate/engage/styles';
import { useShowFavoritesCounter } from '../../../TabBar/components/FavoritesIconBadge/hooks';
import { resolveActionIcon, resolveActionIconName } from '../../../../helpers/actionIcons';
import { getCountAriaLabel } from '../../../../helpers/countAriaLabel';

const AppBarIcon = AppBar.Icon as unknown as ComponentType<Record<string, unknown>>;

const CORE_COUNTER_ACTIONS = ['cart', 'favorites'];

const useStyles = makeStyles()(theme => ({
  badge: {
    position: 'absolute',
    top: theme.spacing(0.25),
    // Keeps the badge inside the button, so on the last button it clears the screen edge or the
    // status column's line.
    right: theme.spacing(0.5),
    transform: 'scale(0.875)',
    transformOrigin: 'top right',
  },
}));

interface ResolvedButtonProps {
  action: ResolvedNavigationAction;
  settings: NavigationActionSettings;
  slot: AppBarButtonSlot;
}

/**
 * The button of a resolved action. Core actions are named by their label, extension actions by
 * `getExtensionButtonLabel` with their `appBar` details before their `tabBar` details, so they
 * keep a name while their label is empty. The icon is the merchant's, else the one
 * of `appBar`, else the action's.
 * @param props The component props.
 * @param props.action The resolved action.
 * @param props.settings The configured action.
 * @param props.slot The slot of the button.
 * @returns The button with its badge. Cart and favorites count as in their tabs, other actions show
 * the badge of the action.
 */
const ResolvedButton = ({ action, settings, slot }: ResolvedButtonProps) => {
  const { classes, cx } = useStyles();
  const { label, onClick } = action;
  const isFavorites = settings.action === 'favorites';
  const hasCoreCounter = CORE_COUNTER_ACTIONS.includes(settings.action);
  const showFavoritesCounter = useShowFavoritesCounter();
  const showFavoritesBadge = useSelector(getShowWishlistItemsCountBadge) as boolean;
  const appBarMeta = getExtensionActionMeta(settings.action, 'appBar');
  const text = CORE_NAVIGATION_ACTIONS[settings.action]
    ? i18n.text(label)
    : getExtensionButtonLabel(
      settings.action,
      label,
      appBarMeta,
      getExtensionActionMeta(settings.action, 'tabBar')
    );
  const badge = getNavigationActionBadge(action, text);
  const { count, max } = badge;
  const showBadge = count > 0 && (!isFavorites || showFavoritesBadge);
  const showCount = isFavorites ? showFavoritesCounter : badge.showCount;
  const coreAriaLabel = showBadge && showCount ? getCountAriaLabel(text, count) : text;
  const iconName = resolveActionIconName(settings.icon, appBarMeta?.icon ?? '', action.icon);
  const IconComponent = resolveActionIcon(iconName ?? '');

  const renderBadge = useCallback(() => (
    <Badge
      count={count}
      max={max}
      showCount={showCount}
      className={cx(classes.badge, 'theme__app-bar__action-badge')}
    />
  ), [count, max, classes.badge, cx, showCount]);

  return (
    <AppBarIcon
      icon={IconComponent}
      onClick={onClick}
      badge={showBadge ? renderBadge : null}
      aria-label={hasCoreCounter ? coreAriaLabel : badge.ariaLabel ?? text}
      testId={`AppBarAction-${iconName ?? action.icon}`}
      className="theme__app-bar__action"
      data-action={settings.action}
      data-slot={slot}
    />
  );
};

interface Props {
  settings: NavigationActionSettings;
  slot: AppBarButtonSlot;
  /** Whether the header floats over the content. */
  overlay?: boolean;
}

/**
 * A header button that runs a configured action. The cart button keeps the portals of the former
 * cart button of the product page.
 * @param props The component props.
 * @param props.settings The configured action.
 * @param props.slot The slot of the button.
 * @param props.overlay Whether the header floats over the content.
 * @returns The button, or nothing while the action is not available.
 */
const ActionButton = ({ settings, slot, overlay = false }: Props) => (
  <NavigationAction settings={settings}>
    {(action) => {
      const button = (
        <SurroundPortals
          portalName={`${APP_BAR_ACTION}.${slot}`}
          portalProps={{
            slot,
            settings,
            action,
            overlay,
          }}
        >
          <ResolvedButton action={action} settings={settings} slot={slot} />
        </SurroundPortals>
      );

      return settings.action === 'cart'
        ? <SurroundPortals portalName={APP_BAR_CART_BUTTON}>{button}</SurroundPortals>
        : button;
    }}
  </NavigationAction>
);

export default ActionButton;
