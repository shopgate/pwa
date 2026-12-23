import { useContext } from 'react';
import { ChevronIcon, Ellipsis } from '@shopgate/engage/components';
import { ButtonBase } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { useAppSelector } from '@shopgate/engage/core/hooks';
import { makeStyles } from '@shopgate/engage/styles';
import { getWishlistItemNotesEnabled } from '@shopgate/engage/settings/selectors/shopSettings';
import { EntryListContext } from '../../../components/EntryCard';

export interface ItemNotesProps {
  notes?: string;
  /** Opens the dialog that shows, changes and deletes the comment. */
  onClick: () => void;
}

const useStyles = makeStyles()(theme => ({
  root: {
    borderTop: `1px solid ${theme.components.separatorLine.borderColor}`,
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing(1),
    width: '100%',
    minHeight: 44,
    padding: theme.spacing(1, 1.5),
    textAlign: 'left',
    fontSize: theme.typography.body2.fontSize,
    lineHeight: 1.4,
    color: theme.palette.text.primary,
    '&[data-empty]': {
      color: theme.palette.primary.main,
      fontWeight: theme.typography.fontWeightMedium,
    },
    '[data-flat] &': {
      paddingLeft: 0,
      paddingRight: 0,
    },
  },
  text: {
    flexGrow: 1,
    minWidth: 0,
    overflowWrap: 'break-word',
  },
  icon: {
    display: 'inline-flex',
    flexShrink: 0,
    fontSize: theme.components.icon.medium,
    color: theme.palette.text.secondary,
    transform: 'rotate(180deg)',
  },
}));

/**
 * The comment row at the bottom of a favorites card. It renders nothing when the shop has no
 * comments on lists.
 * @returns The comment row.
 */
const ItemNotes = ({ notes, onClick }: ItemNotesProps) => {
  const { classes, cx } = useStyles();
  const isEnabled = useAppSelector(getWishlistItemNotesEnabled);
  const { columns } = useContext(EntryListContext);

  if (!isEnabled) {
    return null;
  }

  return (
    <div className={cx(classes.root, 'engage__favorites__item__notes')}>
      <ButtonBase
        onClick={onClick}
        aria-label={notes ? `${i18n.text('favorites.comments.edit')}: ${notes}` : undefined}
        aria-haspopup="dialog"
        data-empty={notes ? undefined : 'true'}
        className={cx(
          classes.button,
          'engage__favorites__item__notes__button',
          'engage__favorites__item__notes__edit-button'
        )}
      >
        {notes ? (
          <>
            <Ellipsis
              key={`${columns}-${notes}`}
              rows={2}
              useNativeClamp={false}
              className={classes.text}
            >
              {notes}
            </Ellipsis>
            <span className={classes.icon} aria-hidden>
              <ChevronIcon />
            </span>
          </>
        ) : i18n.text('favorites.comments.add')}
      </ButtonBase>
    </div>
  );
};

export default ItemNotes;
