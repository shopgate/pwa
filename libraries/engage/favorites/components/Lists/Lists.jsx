import React, {
  useState, useCallback, useContext, useRef,
} from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { SurroundPortals, ViewContext } from '@shopgate/engage/components';
import { showModal } from '@shopgate/engage/core/actions';
import { hasNewServices } from '@shopgate/engage/core/helpers';
import {
  getFavoritesLists,
  isInitialLoading,
  getHasMultipleFavoritesListsSupport,
} from '@shopgate/pwa-common-commerce/favorites/selectors';
import addFavoritesList from '@shopgate/pwa-common-commerce/favorites/actions/addFavoritesList';
import updateFavoritesList from '@shopgate/pwa-common-commerce/favorites/actions/updateFavoritesList';
import removeFavoritesList from '@shopgate/pwa-common-commerce/favorites/actions/removeFavoritesList';
import { removeFavorites } from '@shopgate/pwa-common-commerce/favorites/actions/toggleFavorites';
import addProductsToCart from '@shopgate/pwa-common-commerce/cart/actions/addProductsToCart';
import {
  FulfillmentSheet, MULTI_LINE_RESERVE, STAGE_SELECT_STORE, DIRECT_SHIP,
} from '@shopgate/engage/locations';
import { openSheet } from '@shopgate/engage/locations/providers/FulfillmentProvider';
import { getPreferredLocation, getPreferredFulfillmentMethod, getUserSearch } from '@shopgate/engage/locations/selectors';
import { makeGetEnabledFulfillmentMethods } from '@shopgate/engage/core/config';
import { fetchProductLocations } from '@shopgate/engage/locations/actions';

import List from '../List';
import ListsModal from './ListsModal';
import ListTabs from './ListTabs';
import CommentDialog from '../CommentDialog';
import ItemFulfillmentMethod from '../ItemFulfillmentMethod';
import { FAVORITES_LIST } from '../../constants/Portals';

const PANEL_ID = 'favorites-list-panel';

let lastListId = null;

/**
 * @returns {Object}
 */
const makeMapStateToProps = () => {
  const getFulfillmentMethods = makeGetEnabledFulfillmentMethods();
  return (state, props) => ({
    isInitializing: isInitialLoading(state),
    lists: getFavoritesLists(state),
    preferredLocation: getPreferredLocation(state, props),
    preferredFulfillmentMethod: getPreferredFulfillmentMethod(state, props),
    shopFulfillmentMethods: getFulfillmentMethods(state, props),
    userSearch: getUserSearch(state),
    hasMultipleFavoritesListsSupport: getHasMultipleFavoritesListsSupport(state),
  });
};

/**
 * @param {Object} dispatch Dispatch
 * @returns {Object}
 */
const mapDispatchToProps = dispatch => ({
  addList: name => dispatch(addFavoritesList(name)),
  updateList: (id, name) => dispatch(updateFavoritesList(id, name)),
  removeList: async ({ id, name }) => {
    const confirmed = await dispatch(showModal({
      message: 'favorites.delete_list_modal.message',
      title: 'favorites.delete_list_modal.title',
      params: { name },
    }));

    if (confirmed) {
      dispatch(removeFavoritesList(id));
    }
  },
  removeItem: (listId, productId) => dispatch(removeFavorites(productId, false, listId)),
  addToCart: (...params) => dispatch(addProductsToCart(...params)),
  fetchLocations: (productId, params) => dispatch(fetchProductLocations(productId, params)),
});

/**
 * @param {Object} props Props
 * @returns {Object}
 */
const FavoriteLists = ({
  addList,
  updateList,
  removeList,
  removeItem,
  addToCart,
  preferredFulfillmentMethod,
  preferredLocation,
  lists,
  isInitializing,
  shopFulfillmentMethods,
  userSearch,
  fetchLocations,
  hasMultipleFavoritesListsSupport,
}) => {
  const { scrollTop } = useContext(ViewContext);
  const [selectedListId, setSelectedListId] = useState(lastListId);
  const selectedList = lists.find(({ id }) => id === selectedListId) || lists[0];
  // Add to cart state.
  const promiseRef = useRef(null);
  const [activeProductId, setActiveProductId] = useState(null);
  const [fulfillmentMethods, setFulfillmentMethods] = useState([]);
  const [fulfillmentMethod, setFulfillmentMethod] = useState(null);
  const [foMethodChooser, setFOMethodChooser] = useState(false);

  const handleAddToCartWithMethod = useCallback((method) => {
    // Hide modal if visible.
    setFOMethodChooser(false);

    // Handle cancellation.
    if (!method) {
      return;
    }

    const {
      productId, quantity, resolve, reject,
    } = promiseRef.current;
    setFulfillmentMethod(method);

    // Direct ship.
    if (method === 'directShip') {
      resolve(addToCart([{
        productId,
        quantity,
      }]));
      return;
    }

    // Open the sheet
    fetchLocations(productId, userSearch);
    setTimeout(() => {
      openSheet({
        callback: (location) => {
          if (!location) {
            reject();
            return;
          }

          resolve(addToCart([{
            productId,
            quantity,
            fulfillment: {
              method,
              location: {
                code: location.code,
                name: location.name || '',
              },
            },
          }]));
        },
        fulfillmentPath: MULTI_LINE_RESERVE,
        stage: STAGE_SELECT_STORE,
      });
    }, 10);
  }, [addToCart, fetchLocations, userSearch]);

  const handleAddToCart = useCallback((product, quantity = 1) => {
    if (!hasNewServices()) {
      return addToCart([{
        productId: product.id,
        quantity,
      }]);
    }

    // Get location.
    let activeLocation = null;
    if (preferredLocation) {
      activeLocation = preferredLocation;
    }

    // Get fulfillment method that is both active for location and product.
    let activeFulfillmentMethod = preferredFulfillmentMethod || fulfillmentMethod;
    const availableFulfillmentMethods = shopFulfillmentMethods?.filter(
      s => (product.fulfillmentMethods || []).indexOf(s) !== -1
    ) || [];
    if (activeLocation && !activeFulfillmentMethod && availableFulfillmentMethods.length === 1) {
      [activeFulfillmentMethod] = availableFulfillmentMethods;
    }

    // Direct ship needs neither a location nor an explicit method selection. When it's the only
    // available fulfillment method for the product, add straight to the cart without prompting
    // the user with the fulfillment method chooser.
    if (
      !activeFulfillmentMethod
      && availableFulfillmentMethods.length === 1
      && availableFulfillmentMethods[0] === DIRECT_SHIP
    ) {
      return addToCart([{
        productId: product.id,
        quantity,
      }]);
    }

    // If all options are already configured immediately add it to the cart.
    if (activeFulfillmentMethod && activeLocation) {
      return addToCart([{
        productId: product.id,
        quantity,
        fulfillment: {
          method: activeFulfillmentMethod,
          location: {
            code: activeLocation.code,
            name: activeLocation.name || '',
          },
        },
      }]);
    }

    // Create promise to inform add to cart button when ready.
    const promise = new Promise((resolve, reject) => {
      promiseRef.current = {
        resolve,
        reject,
        productId: product.id,
        quantity,
      };
    });

    // Location not set but FO method is set.
    setActiveProductId(product.id);
    if (activeFulfillmentMethod && !activeLocation) {
      handleAddToCartWithMethod(activeFulfillmentMethod);
      return promise;
    } if (!activeFulfillmentMethod && !activeFulfillmentMethod) {
      // Long path is required <- fo method and location unset.
      setFulfillmentMethods(shopFulfillmentMethods);
      setFOMethodChooser(true);
      return promise;
    }
    // Short path is required <- fo method is unset.
    setFulfillmentMethods(availableFulfillmentMethods);
    setFOMethodChooser(true);
    return promise;
  }, [
    addToCart,
    fulfillmentMethod,
    handleAddToCartWithMethod,
    preferredFulfillmentMethod,
    preferredLocation,
    shopFulfillmentMethods,
  ]);

  const handleMethodClose = useCallback(() => {
    if (foMethodChooser) {
      setFOMethodChooser(false);
      promiseRef.current.reject();
    }
  }, [foMethodChooser]);

  // Modal for renaming and adding.
  const [modal, setModal] = useState(null);

  const openAddModal = useCallback(() => setModal({ type: 'add_list' }), []);

  const openRenameModal = useCallback(list => setModal({
    type: 'rename_list',
    list,
  }), []);

  const selectList = useCallback((id) => {
    lastListId = id;
    setSelectedListId(id);
    scrollTop?.();
  }, [scrollTop]);

  const closeModal = useCallback(() => setModal(null), []);

  const confirmModal = useCallback((name) => {
    if (modal.type === 'add_list') {
      addList(name).then(id => id && selectList(id));
    } else {
      updateList(modal.list.id, name);
    }
    closeModal();
  }, [addList, closeModal, modal, selectList, updateList]);

  if (isInitializing) {
    return null;
  }

  const visibleLists = hasMultipleFavoritesListsSupport && selectedList ? [selectedList] : lists;
  const panelProps = hasMultipleFavoritesListsSupport && {
    id: PANEL_ID,
    role: 'tabpanel',
    'aria-label': selectedList?.name,
  };

  return (
    <div>
      {hasMultipleFavoritesListsSupport && selectedList && (
        <ListTabs
          lists={lists}
          activeId={selectedList.id}
          panelId={PANEL_ID}
          onSelect={selectList}
          onAdd={openAddModal}
          onRename={openRenameModal}
          onRemove={removeList}
        />
      )}
      <div {...panelProps}>
        {visibleLists.map(list => (
          <SurroundPortals key={list.id} portalName={FAVORITES_LIST} portalProps={list}>
            <List
              id={list.id}
              removeItem={removeItem}
              addToCart={handleAddToCart}
            />
          </SurroundPortals>
        ))}
      </div>
      {modal ? (
        <ListsModal
          type={modal.type}
          initialName={modal.list?.name}
          onDismiss={closeModal}
          onConfirm={confirmModal}
        />
      ) : null}
      {activeProductId ? (
        <FulfillmentSheet
          productId={activeProductId}
          fulfillmentMethod={fulfillmentMethod}
        />
      ) : null}
      <CommentDialog />
      <ItemFulfillmentMethod
        isOpen={foMethodChooser}
        methods={fulfillmentMethods}
        onSelect={handleAddToCartWithMethod}
        onClose={handleMethodClose}
      />
    </div>
  );
};

FavoriteLists.propTypes = {
  addList: PropTypes.func.isRequired,
  addToCart: PropTypes.func.isRequired,
  fetchLocations: PropTypes.func.isRequired,
  hasMultipleFavoritesListsSupport: PropTypes.bool.isRequired,
  removeItem: PropTypes.func.isRequired,
  removeList: PropTypes.func.isRequired,
  updateList: PropTypes.func.isRequired,
  isInitializing: PropTypes.bool,
  lists: PropTypes.arrayOf(PropTypes.shape()),
  preferredFulfillmentMethod: PropTypes.string,
  preferredLocation: PropTypes.shape(),
  shopFulfillmentMethods: PropTypes.arrayOf(PropTypes.string),
  userSearch: PropTypes.shape(),
};

FavoriteLists.defaultProps = {
  lists: [],
  userSearch: {},
  preferredFulfillmentMethod: null,
  shopFulfillmentMethods: [],
  preferredLocation: null,
  isInitializing: true,
};

export default connect(makeMapStateToProps, mapDispatchToProps)(FavoriteLists);
