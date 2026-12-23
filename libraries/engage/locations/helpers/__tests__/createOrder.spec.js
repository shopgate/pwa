/* eslint-disable extra-rules/no-single-line-objects */
import createOrder from '../createOrder';

jest.mock('@shopgate/engage/core');
jest.mock('@shopgate/pwa-common/helpers/config');
jest.mock('@shopgate/pwa-common-commerce/cart/selectors', () => ({
  getCurrency: () => 'EUR',
  getSubTotal: () => 200,
  getGrandTotal: () => 205,
  getCartItems: () => [{
    id: 'cart-item-1',
    quantity: 2,
    fulfillment: { method: 'ROPIS', location: { code: 'BERLIN' } },
    product: {
      id: 'shoe-black',
      name: 'Shoe',
      featuredImageBaseUrl: 'https://img/shoe-black.jpg',
      price: { unit: 100, default: 200 },
      properties: [{ label: 'Shoe size', value: '42' }],
    },
  }],
}));
jest.mock('../../selectors', () => ({
  getPreferredLocation: () => ({ code: 'BERLIN' }),
  getExternalCustomerNumberForOrder: () => '123456',
}));

const formValues = {
  firstName: 'Anna',
  lastName: 'Buyer',
  cellPhone: '111',
  email: 'anna@example.com',
  firstName2: 'Paul',
  lastName2: 'Pickup',
  cellPhone2: '222',
  email2: 'paul@example.com',
};

const variant = {
  id: 'shoe-black',
  baseProductId: 'shoe',
  name: 'Shoe',
  featuredImageBaseUrl: 'https://img/shoe-black.jpg',
  price: { unitPrice: 100, currency: 'EUR' },
  characteristics: [{ id: 1, label: 'Color', value: 'Dark Black' }],
};

/**
 * @returns {Object}
 */
const getState = () => ({
  product: {
    productsById: {
      shoe: {
        productData: { id: 'shoe', featuredImageBaseUrl: 'https://img/shoe.jpg' },
      },
    },
  },
});

describe('engage > locations > helpers > createOrder', () => {
  it('should reserve a single product in the selected store', () => {
    const order = createOrder(formValues, variant, getState);

    expect(order).toMatchObject({
      currencyCode: 'EUR',
      subTotal: 100,
      total: 100,
      externalCustomerNumber: '123456',
      addressSequences: [
        {
          type: 'billing',
          firstName: 'Anna',
          lastName: 'Buyer',
          phone: '111',
          emailAddress: 'anna@example.com',
          country: 'DE',
        },
        {
          type: 'pickup',
          firstName: 'Paul',
          lastName: 'Pickup',
          phone: '222',
          emailAddress: 'paul@example.com',
          country: 'DE',
        },
      ],
      lineItems: [{
        code: 'shoe-black',
        quantity: 1,
        fulfillmentMethod: 'ROPIS',
        fulfillmentLocationCode: 'BERLIN',
        price: 100,
        product: {
          image: 'https://img/shoe-black.jpg',
          options: [{ code: '1', name: 'Color', value: { code: 'dark_black', name: 'Dark Black' } }],
        },
      }],
    });
  });

  it('should use the image of the base product when the variant has none', () => {
    const order = createOrder(formValues, { ...variant, featuredImageBaseUrl: null }, getState);

    expect(order.lineItems[0].product.image).toBe('https://img/shoe.jpg');
  });

  it('should reserve all cart items with their store, quantity and price', () => {
    const order = createOrder(formValues, null, getState);

    expect(order).toMatchObject({
      currencyCode: 'EUR',
      subTotal: 200,
      total: 205,
      lineItems: [{
        code: 'cart-item-1',
        quantity: 2,
        fulfillmentMethod: 'ROPIS',
        fulfillmentLocationCode: 'BERLIN',
        price: 200,
        product: {
          code: 'shoe-black',
          image: 'https://img/shoe-black.jpg',
          price: 100,
          options: [{ code: 'shoe_size', name: 'Shoe size', value: { code: '42', name: '42' } }],
        },
      }],
    });
  });
});
/* eslint-enable extra-rules/no-single-line-objects */
