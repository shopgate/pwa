/* eslint-disable react/prop-types, require-jsdoc */
const React = require('react');

const createSurroundPortalsMock = () => function SurroundPortals(props) {
  return <div data-testid="surround-portals">{props.children}</div>;
};

const createCartTotalLineMock = () => {
  function CartTotalLine(props) {
    return <div data-testid="cart-total-line" className={props.className}>{props.children}</div>;
  }

  CartTotalLine.Label = function Label(props) {
    return <div data-testid="cart-total-line-label">{props.label}</div>;
  };

  CartTotalLine.Amount = function Amount(props) {
    return <div data-testid="cart-total-line-amount">{`${props.amount} ${props.currency}`}</div>;
  };

  CartTotalLine.Hint = function Hint(props) {
    return <div data-testid="cart-total-line-hint">{props.hint}</div>;
  };

  CartTotalLine.Spacer = function Spacer(props) {
    return <div data-testid="cart-total-line-spacer" className={props.className} />;
  };

  return CartTotalLine;
};

const createButtonMock = () => function Button(props) {
  return (
    <button
      type="button"
      className={props.className}
      disabled={props.disabled}
      onClick={props.onClick}
      data-color={props.color}
      data-href={props.href}
    >
      {props.children}
    </button>
  );
};

module.exports = {
  createSurroundPortalsMock,
  createCartTotalLineMock,
  createButtonMock,
};

/* eslint-enable react/prop-types, require-jsdoc */
