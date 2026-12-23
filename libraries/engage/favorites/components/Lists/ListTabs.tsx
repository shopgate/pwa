import { useLayoutEffect, useRef } from 'react';
import type { MouseEvent } from 'react';
import { ContextMenu, SurroundPortals } from '@shopgate/engage/components';
import { ButtonBase, IconButton } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { makeStyles } from '@shopgate/engage/styles';
import type { FavoritesList } from '@shopgate/pwa-common-commerce/favorites/types';
import { SignIcon } from '../../../product/components/QuantityStepper';
import {
  FAVORITES_LIST_ADD_BUTTON,
  FAVORITES_LIST_CONTEXT_MENU,
  FAVORITES_LIST_TABS,
} from '../../constants/Portals';

export interface ListTabsProps {
  lists: FavoritesList[];
  activeId: string;
  /** Id of the element that shows the products of the active list. */
  panelId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onRename: (list: FavoritesList) => void;
  onRemove: (list: FavoritesList) => void;
}

const DEFAULT_LIST_ID = 'DEFAULT';
const HEIGHT = 46;

const useStyles = makeStyles()(theme => ({
  root: {
    display: 'flex',
    borderBottom: `1px solid ${theme.components.separatorLine.borderColor}`,
  },
  tabs: {
    flexGrow: 1,
    minWidth: 0,
    display: 'flex',
    overflowX: 'auto',
    paddingLeft: theme.spacing(1),
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  tab: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    height: HEIGHT,
    color: theme.palette.text.secondary,
    borderBottom: '2px solid transparent',
    '&[data-active]': {
      color: theme.palette.text.primary,
      borderBottomColor: theme.palette.primary.main,
      paddingRight: theme.spacing(0.5),
    },
  },
  label: {
    height: '100%',
    padding: theme.spacing(0, 1.5),
    fontSize: theme.typography.body1.fontSize,
    whiteSpace: 'nowrap',
    color: 'inherit',
    '&[aria-selected="true"]': {
      paddingRight: theme.spacing(0.5),
      fontWeight: theme.typography.fontWeightMedium,
    },
  },
  add: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(0, 0.5),
  },
}));

/**
 * The tabs of the favorites lists. The button that adds a list stays next to the scrolling tabs.
 * @returns The tabs.
 */
const ListTabs = ({
  lists, activeId, panelId, onSelect, onAdd, onRename, onRemove,
}: ListTabsProps) => {
  const { classes, cx } = useStyles();
  const activeRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    activeRef.current?.scrollIntoView?.({
      block: 'nearest',
      inline: 'center',
    });
  }, [activeId]);

  /**
   * Opens the list of the clicked tab.
   * @param event The click event.
   */
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onSelect(event.currentTarget.value);
  };

  return (
    <SurroundPortals
      portalName={FAVORITES_LIST_TABS}
      portalProps={{
        lists,
        activeId,
        onSelect,
      }}
    >
      <div className={cx(classes.root, 'engage__favorites__tabs')}>
        <div
          role="tablist"
          aria-label={i18n.text('titles.favorites')}
          className={classes.tabs}
        >
          {lists.map((list) => {
            const isActive = list.id === activeId;

            return (
              <div
                key={list.id}
                ref={isActive ? activeRef : undefined}
                role="presentation"
                className={cx(classes.tab, 'engage__favorites__tab')}
                data-active={isActive || undefined}
              >
                <ButtonBase
                  role="tab"
                  value={list.id}
                  aria-selected={isActive}
                  aria-controls={isActive ? panelId : undefined}
                  onClick={handleClick}
                  className={classes.label}
                >
                  {list.name}
                </ButtonBase>
                {isActive && (
                  <SurroundPortals
                    portalName={FAVORITES_LIST_CONTEXT_MENU}
                    portalProps={{ id: list.id }}
                  >
                    <ContextMenu>
                      <ContextMenu.Item onClick={() => onRename(list)}>
                        {i18n.text('favorites.rename_list')}
                      </ContextMenu.Item>
                      <ContextMenu.Item
                        onClick={() => onRemove(list)}
                        disabled={list.id === DEFAULT_LIST_ID}
                      >
                        {i18n.text('favorites.remove_list')}
                      </ContextMenu.Item>
                    </ContextMenu>
                  </SurroundPortals>
                )}
              </div>
            );
          })}
        </div>
        <div className={classes.add}>
          <SurroundPortals portalName={FAVORITES_LIST_ADD_BUTTON} portalProps={{ onAdd }}>
            <IconButton
              aria-label={i18n.text('favorites.add_list')}
              onClick={onAdd}
              className="engage__favorites__add-list"
            >
              <SignIcon plus />
            </IconButton>
          </SurroundPortals>
        </div>
      </div>
    </SurroundPortals>
  );
};

export default ListTabs;
