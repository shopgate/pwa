import type { MouseEvent } from 'react';
import { Button, CircularProgress } from '@shopgate/engage/components/v2';
import { i18n } from '@shopgate/engage/core/helpers';
import { makeStyles } from '@shopgate/engage/styles';
import { AddedTick } from '../AddedTick';
import type { AddToCartFeedbackState } from '../../hooks/useAddToCartFeedback';

export interface AddToCartButtonProps {
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  state: AddToCartFeedbackState;
  className?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  testId?: string;
  'aria-label'?: string;
}

const useStyles = makeStyles({ name: 'AddToCartButton' })(theme => ({
  root: {
    position: 'relative',
    minHeight: 46,
    paddingLeft: theme.spacing(1),
    paddingRight: theme.spacing(1),
    whiteSpace: 'nowrap',
  },
  label: {
    '&[data-hidden]': {
      opacity: 0,
    },
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    fontSize: '1.5em',
  },
}));

/**
 * The large add to cart button of the product page and the favorites. While the product is added
 * it shows a spinner, after success a tick, then its label again.
 * @returns The button.
 */
const AddToCartButton = ({
  onClick, state, className, disabled = false, fullWidth = false, testId, 'aria-label': ariaLabel,
}: AddToCartButtonProps) => {
  const { classes, cx } = useStyles();
  const pending = state === 'pending';
  const added = state === 'added';

  return (
    <Button
      color="cta"
      className={cx(classes.root, 'engage__add-to-cart-button', className)}
      onClick={onClick}
      disabled={disabled}
      fullWidth={fullWidth}
      aria-busy={pending || undefined}
      aria-label={ariaLabel}
      data-state={state}
      testId={testId}
    >
      <span className={classes.label} data-hidden={pending || added ? 'true' : undefined}>
        {i18n.text('product.add_to_cart')}
      </span>
      {pending && (
        <span className={classes.overlay} aria-hidden>
          <CircularProgress color="inherit" size={20} />
        </span>
      )}
      {added && (
        <AddedTick className={cx(classes.overlay, classes.tick)} />
      )}
    </Button>
  );
};

export default AddToCartButton;
