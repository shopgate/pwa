import React, { PureComponent } from 'react';
import PropTypes from 'prop-types';
import { Conditioner } from '@shopgate/pwa-core';
import {
  TaxDisclaimer,
} from '@shopgate/engage/components';
import { Section } from '@shopgate/engage/a11y';
import {
  Characteristics,
  Options,
  ProductProperties,
  RelationsSlider,
  Description,
} from '@shopgate/engage/product/components';
import {
  FulfillmentSelector,
  FulfillmentSheet,
  FulfillmentPathSelector,
} from '@shopgate/engage/locations';
import { ReviewsPreview } from '@shopgate/engage/reviews';
import { ProductContext } from '@shopgate/engage/product/contexts';
import { RecentlyViewedProducts } from '@shopgate/engage/recently-viewed-products';
import Media from '../Media';
import ProductLayout from '../Layout';
import Header from '../Header';
import AppBar from '../AppBar';
import AddToCartBar from '../AddToCartBar';
import connect from './connector';

/**
 * The product content component.
 */
class ProductContent extends PureComponent {
  static propTypes = {
    baseProductId: PropTypes.string,
    currency: PropTypes.string,
    fulfillmentMethods: PropTypes.arrayOf(PropTypes.string),
    isVariant: PropTypes.bool,
    productDataLoaded: PropTypes.bool,
    productId: PropTypes.string,
    productIsFetching: PropTypes.bool,
    productRequestFailed: PropTypes.bool,
    variantId: PropTypes.string,
  };

  static defaultProps = {
    baseProductId: null,
    currency: null,
    fulfillmentMethods: null,
    isVariant: false,
    productDataLoaded: false,
    productRequestFailed: false,
    productId: null,
    variantId: null,
    productIsFetching: false,
  };

  /**
   * @param {Object} props The component props.
   */
  constructor(props) {
    super(props);

    this.baseContextValue = {
      conditioner: new Conditioner(),
    };

    this.state = {
      currency: props.currency,
      options: {},
      optionsPrices: {},
      productId: props.variantId ? props.baseProductId : props.productId,
      variantId: props.variantId ? props.variantId : null,
      displayVariantId: props.variantId ? props.variantId : null,
      fulfillmentMethods: props.fulfillmentMethods,
      characteristics: null,
      quantity: 1,
    };

    this.memoizedContextValue = {
      ...this.state,
      ...this.baseContextValue,
      isFetching: props.productIsFetching,
      setOption: this.setOption,
      setQuantity: this.setQuantity,
      setCharacteristics: this.setCharacteristics,
    };
    this.lastState = this.state;
    this.lastIsFetching = props.productIsFetching;
  }

  /**
   * Maps the single productId from the route and the different properties from the connector
   * selectors to a productId and a variantId and updates the component state with them.
   * @param {Object} nextProps The next component props.
   */
  UNSAFE_componentWillReceiveProps(nextProps) {
    let productId = nextProps.baseProductId || nextProps.productId;
    let { variantId } = nextProps;
    const productIdChanged = (this.props.productId !== nextProps.productId);

    if (productIdChanged && nextProps.isVariant) {
      if (this.props.baseProductId) {
        // Use the previous baseProductId as productId when the component switched to a variant.
        productId = this.props.baseProductId;
      }

      // Map the productId from the route to the variantId.
      variantId = nextProps.productId;
    }

    const keepDisplayedVariant = !!variantId
      && !nextProps.productDataLoaded
      && !nextProps.productRequestFailed;

    this.setState(prevState => ({
      productId,
      variantId,
      displayVariantId: keepDisplayedVariant ? prevState.displayVariantId : variantId,
      currency: nextProps.currency,
      quantity: 1,
      fulfillmentMethods: nextProps.fulfillmentMethods,
      ...(productIdChanged && {
        options: {},
        optionsPrices: {},
      }),
    }));
  }

  /**
   * Stores the selected options in local state.
   * @param {string} optionId The ID of the option.
   * @param {string} value The option value.
   * @param {number} [price=0] The option value.
   */
  setOption = (optionId, value, price = 0) => {
    this.setState(prevState => ({
      options: {
        ...prevState.options,
        [optionId]: value,
      },
      optionsPrices: {
        ...prevState.optionsPrices,
        [optionId]: !!value && price,
      },
    }));
  };

  /**
   * Stores the selected quantity. Call provided cb
   * @param {number} quantity product quantity.
   * @param {Function} cb when context is updated
   */
  setQuantity = (quantity, cb = null) => {
    this.setState({ quantity }, cb);
  };

  /**
   * Stores the currently selected characteristics.
   * @param {Object} characteristics The characteristics set.
   */
  setCharacteristics = (characteristics) => {
    this.setState(() => ({
      characteristics: (characteristics !== null) ? {
        ...characteristics,
      } : null,
    }));
  };

  /**
   * Gets the memoized context value for the ProductContext.
   * @returns {Object} The memoized context value containing state and methods.
   */
  getMemoizedContextValue = () => {
    const isFetching = this.props.productIsFetching;

    if (this.lastState !== this.state || this.lastIsFetching !== isFetching) {
      this.lastState = this.state;
      this.lastIsFetching = isFetching;

      this.memoizedContextValue = {
        ...this.state,
        ...this.baseContextValue,
        isFetching,
        setOption: this.setOption,
        setQuantity: this.setQuantity,
        setCharacteristics: this.setCharacteristics,
      };
    }

    return this.memoizedContextValue;
  };

  /**
   * @return {JSX}
   */
  render() {
    const id = this.state.variantId || this.state.productId;
    const { productId, variantId, displayVariantId } = this.state;
    const contextValue = this.getMemoizedContextValue();

    return (
      <div data-test-id={productId}>
        <AppBar productId={productId} />
        <ProductContext.Provider value={contextValue}>
          <ProductLayout media={<Media aria-hidden />}>
            <Header />
            {/*
              This feature is currently in BETA testing.
              It should only be used for approved BETA Client Projects
            */}
            <RelationsSlider desiredPosition="header" />
            <Section title="product.sections.options">
              <Characteristics productId={productId} variantId={variantId} />
              <Options />
            </Section>
            <Section title="product.sections.fulfillment">
              <FulfillmentSelector
                productId={variantId || productId}
                conditioner={this.baseContextValue.conditioner}
              />
            </Section>
            <Section title="product.sections.description">
              <Description productId={productId} variantId={displayVariantId} />
            </Section>
            {/*
              This feature is currently in BETA testing.
              It should only be used for approved BETA Client Projects
            */}
            <RelationsSlider desiredPosition="description" />
            <Section title="product.sections.properties">
              <ProductProperties
                productId={productId}
                variantId={displayVariantId}
              />
            </Section>
            {/*
                This feature is currently in BETA testing.
                It should only be used for approved BETA Client Projects
              */}
            <RelationsSlider desiredPosition="properties" />
            <RecentlyViewedProducts area="product" excludedProductId={productId} />
            <Section title="product.sections.ratings">
              <ReviewsPreview productId={productId} showTitle />
            </Section>
            <TaxDisclaimer />
          </ProductLayout>
          <AddToCartBar
            productId={id}
            options={contextValue.options}
            conditioner={contextValue.conditioner}
          />
          <FulfillmentSheet />
          <FulfillmentPathSelector />
        </ProductContext.Provider>
      </div>
    );
  }
}

export default connect(ProductContent);
