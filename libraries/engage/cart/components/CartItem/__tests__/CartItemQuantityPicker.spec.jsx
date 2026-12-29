import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CartItemQuantityPicker } from '../CartItemQuantityPicker';

describe('<CartItemQuantityPicker />', () => {
  it('should have an amount of 1 by default', () => {
    render(<CartItemQuantityPicker />);

    expect(screen.getByRole('textbox')).toHaveValue('1');
  });

  it('should have an amount of 3 via prop', () => {
    render(<CartItemQuantityPicker quantity={3} />);

    expect(screen.getByRole('textbox')).toHaveValue('3');
  });

  it('should have an amount of 0, if 0 is supplied', () => {
    render(<CartItemQuantityPicker quantity={0} />);

    expect(screen.getByRole('textbox')).toHaveValue('0');
  });

  describe('Given editMode prop is handled correctly', () => {
    it('should focus the input, if the editMode is enabled via prop', () => {
      const { rerender } = render(<CartItemQuantityPicker />);
      const inputNode = screen.getByRole('textbox');
      jest.spyOn(inputNode, 'focus');

      rerender(<CartItemQuantityPicker editMode />);

      expect(inputNode.focus).toHaveBeenCalled();
    });

    it('should not call focus when editMode is false', () => {
      const { rerender } = render(<CartItemQuantityPicker />);
      const inputNode = screen.getByRole('textbox');
      jest.spyOn(inputNode, 'focus');

      rerender(<CartItemQuantityPicker editMode={false} />);

      expect(inputNode.focus).not.toHaveBeenCalled();
    });
  });

  describe('Given onChange callback is triggered correctly', () => {
    let input;
    let onChangeMock;

    beforeEach(() => {
      onChangeMock = jest.fn();

      render(<CartItemQuantityPicker quantity={2} onChange={onChangeMock} />);
      input = screen.getByRole('textbox');
    });

    it('should trigger the callback when the input changed', () => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '123' } });
      fireEvent.blur(input);

      expect(onChangeMock.mock.calls.length).toBe(1);
      expect(onChangeMock).toHaveBeenCalledWith(123);
    });

    it('should not trigger the callback when the input didn\'t change', () => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '2' } });
      fireEvent.blur(input);

      expect(onChangeMock.mock.calls.length).toBe(0);
    });
  });

  describe('Given onToggleEditMode callback is triggered correctly', () => {
    let input;
    let onToggleEditModeMock;

    beforeEach(() => {
      onToggleEditModeMock = jest.fn();

      render(<CartItemQuantityPicker onToggleEditMode={onToggleEditModeMock} />);
      input = screen.getByRole('textbox');
    });

    it('should trigger the callback when the input was focused', () => {
      fireEvent.focus(input);

      expect(onToggleEditModeMock).lastCalledWith(true);
    });

    it('should trigger the callback when the input was blurred', () => {
      fireEvent.focus(input);
      fireEvent.blur(input);

      expect(onToggleEditModeMock).lastCalledWith(false);
    });

    it('should restore the quantity and end the edit mode when the emptied input was blurred', () => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: '' } });
      fireEvent.blur(input);

      expect(input).toHaveValue('1');
      expect(onToggleEditModeMock).lastCalledWith(false);
    });
  });
});
