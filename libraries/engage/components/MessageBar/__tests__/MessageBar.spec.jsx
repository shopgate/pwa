import React from 'react';
import { render, screen } from '@testing-library/react';
import { i18n } from '@shopgate/engage/core/helpers';
import { MessageBar } from '../index';

jest.unmock('@shopgate/engage/core/helpers/i18n');

const MESSAGE1 = 'This is some information';
const MESSAGE2 = 'This is an error that happened here.';
const MESSAGE3 = 'This is just a warning. Nothing to freak out about.';
const MESSAGE4 = 'Normal pre-translated message.';
const MESSAGE5 = 'Normal pre-translated message two.';
const MESSAGE6 = 'cart.errors.unavailable';
const MESSAGE7 = 'cart.errors.limit';

jest.mock('@shopgate/engage/styles/helpers', () => {
  const originalModule = jest.requireActual('@shopgate/engage/styles/helpers');

  return {
    ...originalModule,
    getCSSCustomProp: (prop) => {
      if (prop === '--color-secondary') {
        return '#5ccee3';
      }

      return originalModule.getCSSCustomProp(prop);
    },
  };
});

describe('<MessageBar />', () => {
  beforeAll(() => {
    i18n.init({
      locales: {
        cart: {
          errors: {
            unavailable: 'No longer available',
            limit: 'Only {count} of {product} left',
          },
        },
      },
      lang: 'en-US',
    });
  });

  describe('General rendering', () => {
    it('should be empty if no messages have been set', () => {
      render(<MessageBar messages={[]} />);
      expect(screen.queryByRole('alert')).toBeNull();
      expect(document.querySelectorAll('[aria-live="assertive"]')).toHaveLength(0);
    });

    it('should render a message as info if type is missing', () => {
      render(<MessageBar messages={[{ message: 'something' }]} />);
      expect(screen.getByRole('alert')).toBeTruthy();
      expect(screen.getByText('something')).toBeTruthy();
    });
  });

  describe('Multiple messages rendering', () => {
    it('should render messages without frontend translation', () => {
      render(<MessageBar
        messages={[
          {
            type: 'info',
            message: MESSAGE1,
          },
          {
            type: 'error',
            message: MESSAGE2,
          },
          {
            type: 'warning',
            message: MESSAGE3,
          },
          {
            message: MESSAGE4,
            translated: null,
          },
          {
            message: MESSAGE5,
            translated: true,
          },
        ]}
      />);

      const alertContent = screen.getByRole('alert').textContent;
      const expectedOrder = [MESSAGE1, MESSAGE2, MESSAGE3, MESSAGE4, MESSAGE5];
      let previousIndex = -1;

      expectedOrder.forEach((message) => {
        const currentIndex = alertContent.indexOf(message);
        expect(currentIndex).toBeGreaterThan(previousIndex);
        previousIndex = currentIndex;
      });
    });

    it('should translate and render all given messages', () => {
      render(<MessageBar
        messages={[
          {
            message: MESSAGE6,
            translated: false,
          },
          {
            message: MESSAGE7,
            messageParams: {
              count: 3,
              product: 'Blue shirt',
            },
            translated: false,
          },
        ]}
      />);

      expect(screen.getByText('No longer available')).toBeInTheDocument();
      expect(screen.getByText('Only 3 of Blue shirt left')).toBeInTheDocument();
    });
  });

  it('should render with custom classNames', () => {
    const { container } = render((
      <MessageBar
        messages={[{ message: MESSAGE1 }]}
        classNames={{
          container: 'cls-container',
          message: 'cls-message',
        }}
      />
    ));
    expect(container.firstChild).toHaveClass('cls-container');
    expect(container.querySelector('.cls-message')).not.toBeNull();
  });
});
