import {
  forwardRef, useContext, useImperativeHandle, useRef, useState,
} from 'react';
import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import TrashOutlineIcon from '@shopgate/pwa-ui-shared/icons/TrashOutlineIcon';
import { keyframes, makeStyles } from '@shopgate/engage/styles';
import { getCardSettings } from '@shopgate/engage/settings/selectors/appSettings';
import Card from '../Card';
import { MessageBar } from '../MessageBar';
import { EntryListContext } from './EntryList';
import { useSwipeToDelete } from './useSwipeToDelete';

export interface EntryCardMessage {
  message?: string;
  type?: string;
}

export interface EntryCardHandle {
  /** Moves the card out like a swipe and calls `onDelete` afterwards. */
  remove: () => void;
}

export interface EntryCardProps {
  /** Left column, usually the product image. */
  image: ReactNode;
  /** Name, variant and further lines next to the image. */
  children: ReactNode;
  /** Top right corner, usually the delete button. */
  action?: ReactNode;
  /** Messages at the top of the card. */
  messages?: EntryCardMessage[];
  /** Left side of the row below the text. */
  quantity?: ReactNode;
  /** Right side of the row below the text. */
  price?: ReactNode;
  /** Own row below quantity and price. */
  button?: ReactNode;
  /** Row at the bottom of the card, across its whole width. */
  note?: ReactNode;
  className?: string;
  /** Called after the card was swiped out. Without it the card can't be swiped. */
  onDelete?: () => void;
  /** Label of the delete button behind the card. */
  deleteLabel?: string;
  /** Fades the card in when it is added to a list that is already shown. */
  animateEntry?: boolean;
}

const enter = keyframes({
  from: {
    opacity: 0,
    transform: 'scale(.96)',
  },
});

const useStyles = makeStyles({ name: 'EntryCard' })(theme => ({
  root: {
    position: 'relative',
    minWidth: 0,
    '&[data-state="swiping"], &[data-state="open"], &[data-state="leaving"]': {
      clipPath: 'inset(-12px)',
    },
    '&[data-entering]': {
      animation: `${enter} 400ms ease`,
      '@media (prefers-reduced-motion: reduce)': {
        animation: 'none',
      },
    },
    '&[data-flat]:not(:last-child)': {
      borderBottom: `1px solid ${theme.components.separatorLine.borderColor}`,
    },
  },
  delete: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 3.25),
    borderRadius: theme.components.cards.borderRadius,
    background: theme.palette.error.main,
    color: theme.palette.error.contrastText,
    fontSize: theme.components.icon.medium,
    visibility: 'hidden',
    '[data-flat] > &': {
      borderRadius: 0,
    },
    '[data-state="swiping"] > &, [data-state="open"] > &, [data-state="leaving"] > &': {
      visibility: 'visible',
    },
  },
  card: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    touchAction: 'pan-y',
    '[data-flat]:not([data-state="idle"]) > &': {
      background: theme.palette.background.default,
    },
  },
  messages: {
    margin: 0,
    borderRadius: 0,
  },
  message: {
    padding: theme.spacing(1, 1.5),
    fontSize: theme.typography.body2.fontSize,
  },
  main: {
    flexGrow: 1,
    display: 'grid',
    gridTemplateColumns: 'var(--entry-card-image-width, 96px) minmax(0, 1fr)',
    columnGap: 14,
    padding: theme.spacing(1.5),
    '[data-flat] > * > &': {
      padding: '14px 0',
    },
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  info: {
    flexGrow: 1,
    minWidth: 0,
    overflowWrap: 'break-word',
  },
  action: {
    flexShrink: 0,
    display: 'flex',
    alignItems: 'flex-start',
    marginTop: theme.spacing(-1),
    marginRight: theme.spacing(-1),
    marginLeft: theme.spacing(0.5),
  },
  footer: {
    marginTop: 'auto',
    paddingTop: 6,
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quantity: {
    order: 1,
    marginRight: 6,
  },
  price: {
    order: 2,
    flex: '1 1 0',
    minWidth: 'min-content',
    textAlign: 'right',
  },
  button: {
    order: 3,
    flex: '0 0 100%',
    marginTop: theme.spacing(1.25),
  },
}));

/**
 * The card of the cart and the favorites: image on the left, text next to it, quantity on the left
 * and price on the right below. It can be swiped to the left to delete it.
 */
const EntryCard = forwardRef<EntryCardHandle, EntryCardProps>(({
  image,
  children,
  action,
  messages = [],
  quantity,
  price,
  button,
  note,
  className,
  onDelete,
  deleteLabel,
  animateEntry = false,
}, ref) => {
  const { classes, cx } = useStyles();
  const { isShown } = useContext(EntryListContext);
  const [isEntering] = useState(() => animateEntry && isShown.current);
  const slotRef = useRef<HTMLLIElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const { style } = useSelector(getCardSettings);
  const isFlat = style === 'flat';
  const { state, remove, handlers } = useSwipeToDelete({
    slotRef,
    cardRef,
    onDelete,
  });

  useImperativeHandle(ref, () => ({ remove }), [remove]);

  return (
    <li
      ref={slotRef}
      className={cx(classes.root, 'engage__entry-card', 'common__list__list-item', className)}
      data-state={state}
      data-entering={isEntering || undefined}
      data-flat={isFlat || undefined}
    >
      {onDelete && (
        <button
          type="button"
          className={cx(classes.delete, 'engage__entry-card__delete')}
          onClick={remove}
          aria-label={deleteLabel}
          tabIndex={-1}
        >
          <TrashOutlineIcon />
        </button>
      )}
      <Card
        ref={cardRef}
        className={cx(classes.card, 'engage__entry-card__card')}
        {...handlers}
      >
        {messages.length > 0 && (
          <MessageBar
            messages={messages}
            classNames={{
              container: classes.messages,
              message: classes.message,
            }}
          />
        )}
        <div className={cx(classes.main, 'engage__entry-card__main')}>
          <div className="engage__entry-card__image">{image}</div>
          <div className={classes.content}>
            <div className={classes.header}>
              <div className={cx(classes.info, 'engage__entry-card__info')}>{children}</div>
              {action && (
                <div className={cx(classes.action, 'engage__entry-card__action')}>{action}</div>
              )}
            </div>
            <div className={cx(classes.footer, 'engage__entry-card__footer')}>
              {quantity && (
                <div className={cx(classes.quantity, 'engage__entry-card__quantity')} data-no-swipe>
                  {quantity}
                </div>
              )}
              {price && (
                <div className={cx(classes.price, 'engage__entry-card__price')}>{price}</div>
              )}
              {button && (
                <div className={cx(classes.button, 'engage__entry-card__button')}>{button}</div>
              )}
            </div>
          </div>
        </div>
        {note}
      </Card>
    </li>
  );
});

EntryCard.displayName = 'EntryCard';

export default EntryCard;
