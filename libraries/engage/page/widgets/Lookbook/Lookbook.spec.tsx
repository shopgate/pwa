import type { CSSProperties, ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useWidget } from '@shopgate/engage/page/hooks';
import Lookbook from './Lookbook';

jest.mock('@shopgate/engage/page/hooks', () => ({
  useWidget: jest.fn(),
}));
jest.mock('@shopgate/engage/core', () => ({
  useNavigation: jest.fn(),
}));
jest.mock('@shopgate/engage/core/helpers', () => ({
  i18n: {
    text: (key: string, params?: { title: string }) => (params ? `${key} ${params.title}` : key),
  },
}));
jest.mock('@shopgate/engage/components', () => {
  const Swiper = ({ children, onSlideChange, style }: {
    children: ReactNode; onSlideChange: (index: number) => void; style: CSSProperties;
  }) => (
    <div style={style}>
      {children}
      <button type="button" onClick={() => onSlideChange(1)}>swipe</button>
    </div>
  );
  Swiper.Item = ({ children }: { children: ReactNode }) => <div>{children}</div>;

  return {
    Swiper,
    Typography: ({ children }: { children: ReactNode }) => <h3>{children}</h3>,
    SheetDrawer: ({
      isOpen, title, onClose, onDidClose, children,
    }: {
      isOpen: boolean; title: string; onClose: () => void; onDidClose: () => void;
      children: ReactNode;
    }) => (isOpen ? (
      <div role="dialog" aria-label={title}>
        {children}
        <button
          type="button"
          onClick={() => {
            onClose();
            onDidClose();
          }}
        >
          close
        </button>
      </div>
    ) : null),
  };
});
jest.mock('../../components/WidgetRichText', () => ({ content }: { content?: string }) => (
  content ? <p>{content}</p> : null
));
jest.mock('./LookMedia', () => ({ look }: { look: { image: { altText: string } } }) => (
  <img alt={look.image.altText} />
));
jest.mock('../ProductSlider', () => {
  const { useContext } = jest.requireActual('react');
  const { WidgetContext } = jest.requireActual('@shopgate/engage/page/components/Widgets/WidgetContext');

  return () => {
    const { code, config } = useContext(WidgetContext);
    return <p>{`strip ${code} ${config.products.searchTerm} ${config.productCount} ${config.showName}`}</p>;
  };
});
jest.mock('../ProductList', () => {
  const { useContext } = jest.requireActual('react');
  const { WidgetContext } = jest.requireActual('@shopgate/engage/page/components/Widgets/WidgetContext');

  return () => {
    const { code, config } = useContext(WidgetContext);
    return <p>{`sheet ${code} ${config.products.searchTerm} ${config.productCount}`}</p>;
  };
});

const looks = [
  {
    image: {
      url: 'https://example.com/city.jpg',
      altText: 'City look',
    },
    title: 'Autumn in the city',
    text: 'Warm jacket, loose trousers.',
    products: { searchTerm: 'jacket' },
  },
  {
    image: {
      url: 'https://example.com/outdoor.jpg',
      altText: 'Outdoor look',
    },
    title: 'Outdoors',
    products: { searchTerm: 'outdoor' },
  },
];

const renderLookbook = (config: object, marginLeft = 0) => {
  (useWidget as jest.Mock).mockReturnValue({
    code: 'w1',
    isPreview: false,
    layout: {
      marginTop: 0,
      marginBottom: 0,
      marginLeft,
      marginRight: 0,
    },
    config: {
      looks,
      ...config,
    },
  });
  return render(<Lookbook />);
};

describe('<Lookbook />', () => {
  it('shows the looks with their titles and texts', () => {
    renderLookbook({
      showHeadline: true,
      headline: { text: 'Autumn lookbook' },
    });

    expect(screen.getByRole('heading', { name: 'Autumn lookbook' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'City look' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Outdoor look' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Autumn in the city' })).toBeInTheDocument();
    expect(screen.getByText('Warm jacket, loose trousers.')).toBeInTheDocument();
  });

  it('lets the looks scroll into the media widget margin', () => {
    renderLookbook({}, 16);

    expect(screen.getByRole('button', { name: 'swipe' }).parentElement).toHaveStyle({
      marginLeft: '-16px',
      paddingLeft: '16px',
    });
  });

  it('shows the products of the look in front below the slider', () => {
    renderLookbook({});

    expect(screen.getByText('strip w1-look-0 jacket 30 true')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'swipe' }));

    expect(screen.getByText('strip w1-look-1 outdoor 30 true')).toBeInTheDocument();
  });

  it('shows the products of a tapped look below the slider', () => {
    renderLookbook({});

    const outdoorLook = screen.getByRole('img', { name: 'Outdoor look' });
    fireEvent.click(outdoorLook);

    expect(screen.getByText('strip w1-look-1 outdoor 30 true')).toBeInTheDocument();
    expect(outdoorLook.closest('.widget__lookbook__look')).toHaveAttribute('data-selected');
    expect(screen.getByRole('img', { name: 'City look' }).closest('.widget__lookbook__look')).not.toHaveAttribute('data-selected');
  });

  it('applies the card settings to the strip', () => {
    renderLookbook({ showName: false });

    expect(screen.getByText('strip w1-look-0 jacket 30 false')).toBeInTheDocument();
  });

  it('hides the strip when it is switched off', () => {
    renderLookbook({ showProductStrip: false });

    expect(screen.queryByText(/strip/)).not.toBeInTheDocument();
  });

  it('shows no "Shop the look" button by default', () => {
    renderLookbook({});

    expect(screen.queryByRole('button', { name: /shop_the_look/ })).not.toBeInTheDocument();
  });

  it('opens the products of a look in a sheet and returns the focus to its button', () => {
    renderLookbook({ showShopTheLook: true });

    const button = screen.getByRole('button', { name: 'page.lookbook.shop_the_look_label Outdoors' });
    fireEvent.click(button);

    expect(screen.getByRole('dialog', { name: 'Outdoors' })).toHaveTextContent('sheet w1-look-1 outdoor 30');

    fireEvent.click(screen.getByRole('button', { name: 'close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it('skips looks without an image', () => {
    renderLookbook({ looks: [{ title: 'No image' }, looks[0]] });

    expect(screen.queryByText('No image')).not.toBeInTheDocument();
    expect(screen.getByText('strip w1-look-0 jacket 30 true')).toBeInTheDocument();
  });

  it('renders nothing without looks', () => {
    const { container } = renderLookbook({ looks: [] });

    expect(container).toBeEmptyDOMElement();
  });
});
