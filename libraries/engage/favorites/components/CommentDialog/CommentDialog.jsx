import React, {
  useEffect, useState, useMemo, useCallback, useRef,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { makeStyles } from '@shopgate/engage/styles';
import { getCommentDialogSettings } from '@shopgate/pwa-common-commerce/favorites/selectors';
import { i18n, usePrevious } from '@shopgate/engage/core';
import {
  Dialog,
  TextField,
  I18n,
  Typography,
} from '@shopgate/engage/components';
import { ButtonBase } from '@shopgate/engage/components/v2';
import { broadcastLiveMessage } from '@shopgate/engage/a11y';
import {
  closeFavoritesCommentDialog,
} from '@shopgate/pwa-common-commerce/favorites/action-creators';
import { updateFavorite } from '@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites';

/**
 * @param {Object} state State.
 * @returns {Object}
 */
const mapStateToProps = state => ({
  settings: getCommentDialogSettings(state),
});

/**
 * @param {Object} dispatch Dispatch.
 * @returns {Object}
 */
const mapDispatchToProps = dispatch => ({
  close: () => dispatch(closeFavoritesCommentDialog()),
  updateFavoriteItem: (productId, listId, quantity, notes) => {
    dispatch(updateFavorite(productId, listId, quantity, notes));
  },
});

const useStyles = makeStyles()(theme => ({
  root: {
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    textAlign: 'left',
    fontSize: theme.typography.body1.fontSize,
  },
  footer: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: -16,
  },
  deleteButton: {
    fontSize: theme.typography.body2.fontSize,
    color: theme.palette.error.main,
  },
  characterCount: {
    marginLeft: 'auto',
    // Right now we don't have a special styling for dialogs in dark mode. To get a better contrast
    // we use the secondary text color from the light theme for better contrast in dark mode.
    ...theme.applyStyles('dark', {
      color: theme.colorSchemes.light.palette.text.secondary,
    }),
  },
}));

const MAX_CHARACTER_COUNT = 250;

/**
 * @param {Object} props Props.
 * @returns {JSX}
 */
const CommentDialog = ({
  settings, close, updateFavoriteItem,
}) => {
  const { classes, cx } = useStyles();
  const isVisible = !!settings;
  const { productId, listId, item } = settings || {};
  const prevProdId = usePrevious(productId);
  const [value, setValue] = useState(item?.notes);
  // Reference to the element that triggered the dialog
  const triggerRef = useRef(null);

  useEffect(() => {
    if (prevProdId !== productId) {
      setValue(item?.notes);
    }
  }, [item, prevProdId, productId]);

  useEffect(() => {
    if (isVisible) {
      triggerRef.current = document.activeElement;
    }
  }, [isVisible]);

  const closeWithMessage = useCallback((message) => {
    setTimeout(() => {
      if (triggerRef?.current) {
        // Focus the element that triggered the dialog after dialog (a11y improvement)
        triggerRef.current.focus();
      }

      if (message) {
        broadcastLiveMessage(message);
      }
    }, 300);

    close();
  }, [close]);

  const handleClose = useCallback(() => closeWithMessage(), [closeWithMessage]);

  const handleDelete = useCallback(() => {
    updateFavoriteItem(productId, listId, undefined, '');
    closeWithMessage('favorites.comments.removed');
  }, [closeWithMessage, listId, productId, updateFavoriteItem]);

  const handleSubmit = useCallback(() => {
    const previous = item?.notes || '';
    const next = value || '';

    if (previous === next) {
      handleClose();
      return;
    }

    if (!next) {
      handleDelete();
      return;
    }

    updateFavoriteItem(productId, listId, undefined, next);
    closeWithMessage(previous ? 'favorites.comments.updated' : 'favorites.comments.added');
  }, [
    closeWithMessage, handleClose, handleDelete, item, listId, productId, updateFavoriteItem, value,
  ]);

  const handleChange = useCallback((newValue) => {
    setValue(newValue);
  }, []);

  const attributes = useMemo(() => ({
    style: {
      maxHeight: 150,
      placeholder: i18n.text('favorites.comment_modal.label'),
    },
    maxLength: MAX_CHARACTER_COUNT,
  }), []);

  if (!isVisible) {
    return null;
  }

  return (
    <Dialog
      onConfirm={handleSubmit}
      onDismiss={handleClose}
      modal={{
        title: i18n.text(`favorites.comment_modal.${(item?.notes || '').length === 0 ? 'titleAdd' : 'titleEdit'}`),
        dismiss: i18n.text('favorites.comment_modal.dismiss'),
        confirm: i18n.text('favorites.comment_modal.confirm'),
      }}
    >
      <div className={classes.root}>
        <TextField
          name="name"
          placeholder={i18n.text('favorites.comment_modal.label')}
          onChange={handleChange}
          value={value}
          className={classes.input}
          attributes={attributes}
          multiLine
          tabIndex={0}
        />
        <div className={classes.footer}>
          {!!item?.notes && (
            <ButtonBase
              onClick={handleDelete}
              className={cx(classes.deleteButton, 'engage__favorites__item__notes__delete-button')}
            >
              {i18n.text('favorites.comments.delete')}
            </ButtonBase>
          )}
          <Typography variant="body2" color="textSecondary" align="right" className={classes.characterCount}>
            <I18n.Text
              string="favorites.comment_modal.characterCount"
              aria-hidden
              params={{
                maxCount: MAX_CHARACTER_COUNT,
                count: value?.length || 0,
              }}
            />
          </Typography>
        </div>
      </div>
    </Dialog>
  );
};

CommentDialog.propTypes = {
  close: PropTypes.func.isRequired,
  updateFavoriteItem: PropTypes.func.isRequired,
  settings: PropTypes.shape(),
};

CommentDialog.defaultProps = {
  settings: null,
};

export default connect(mapStateToProps, mapDispatchToProps)(CommentDialog);
