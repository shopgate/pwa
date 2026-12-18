import type { ReactNode } from 'react';
import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { Provider } from 'react-redux';
import { applyMiddleware, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import { DEFAULT_APP_SETTINGS } from '@shopgate/engage/settings/reducers/appSettings';
import { componentsConfig } from '@shopgate/pwa-common/helpers/config';
import type { RecentlyViewedProductsArea } from '../../types';
import RecentlyViewedProducts from './index';

const mockFetch = jest.fn();
const mockUseRoute = jest.fn();

jest.mock('@shopgate/pwa-common-commerce/product/actions/fetchProductsById', () => ({
  __esModule: true,
  default: (options: unknown) => () => mockFetch(options),
}));
jest.mock('@shopgate/engage/core/helpers', () => ({
  i18n: { text: (key: string) => key },
  hex2bin: (id: string) => ({ 62: 'b' }[id]),
}));
jest.mock('@shopgate/engage/core/hooks', () => ({
  useAppDispatch: jest.requireActual('react-redux').useDispatch,
  useRoute: () => mockUseRoute(),
}));
jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: ({ children }: { children: ReactNode }) => children,
  Typography: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}));
jest.mock('@shopgate/engage/product/components/ProductSlider', () => ({
  __esModule: true,
  default: ({ productIds }: { productIds: string[] }) => <p>{productIds.join(' ')}</p>,
}));
jest.mock('@shopgate/engage/product/components/ProductSlider/hooks', () => ({
  useSlidesPerView: () => 1.3,
}));
jest.mock('@shopgate/engage/product/components/ProductCard/ProductCardPlaceholder', () => ({
  __esModule: true,
  default: () => null,
}));

const product = (id: string) => ({
  productData: {
    id,
    active: true,
  },
});

interface Options {
  area?: RecentlyViewedProductsArea;
  productIds?: string[];
  productsById?: Record<string, unknown>;
  show?: boolean;
}

const setup = ({
  area = 'cart',
  productIds = ['b', 'a'],
  productsById = {
    a: product('a'),
    b: product('b'),
  },
  show = true,
}: Options = {}) => {
  const state = {
    recentlyViewedProducts: { productIds },
    product: { productsById },
    settings: {
      appSettings: {
        ...DEFAULT_APP_SETTINGS,
        cart: {
          ...DEFAULT_APP_SETTINGS.cart,
          recentlyViewed: { show },
        },
      },
    },
  };

  render(
    <Provider store={createStore(() => state, applyMiddleware(thunk))}>
      <RecentlyViewedProducts area={area} excludedProductId={area === 'product' ? 'b' : null} />
    </Provider>
  );
};

describe('<RecentlyViewedProducts />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetch.mockResolvedValue({});
    mockUseRoute.mockReturnValue({ params: {} });
  });

  it('shows the headline and the products, last viewed first', async () => {
    setup();

    expect(await screen.findByRole('heading', { name: 'product.recently_viewed' })).toBeInTheDocument();
    expect(screen.getByText('b a')).toBeInTheDocument();
    expect(mockFetch).toHaveBeenCalledWith({ productIds: ['b', 'a'] });
  });

  it('leaves out the excluded product', async () => {
    setup({ area: 'product' });

    expect(await screen.findByText('a')).toBeInTheDocument();
  });

  it('leaves out the product of the route', async () => {
    mockUseRoute.mockReturnValue({ params: { productId: '62' } });
    setup({ area: 'search' });

    expect(await screen.findByText('a')).toBeInTheDocument();
  });

  it('leaves out the base product when the route shows a variant', async () => {
    mockUseRoute.mockReturnValue({ params: { productId: '62' } });
    setup({
      area: 'search',
      productIds: ['base', 'a'],
      productsById: {
        a: product('a'),
        b: {
          productData: {
            id: 'b',
            active: true,
            baseProductId: 'base',
          },
        },
        base: product('base'),
      },
    });

    expect(await screen.findByText('a')).toBeInTheDocument();
  });

  it('shows nothing without viewed products', () => {
    setup({ productIds: [] });

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('shows placeholders, and nothing when no product is available anymore', async () => {
    let finish: (value: unknown) => void = jest.fn();
    mockFetch.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    setup({ productsById: {} });
    expect(screen.getByText('placeholder-0 placeholder-1')).toBeInTheDocument();

    finish({});

    await waitForElementToBeRemoved(() => screen.queryByRole('heading'));
  });

  it('shows nothing when the merchant switched it off', () => {
    setup({ show: false });

    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(mockFetch).not.toHaveBeenCalled();
  });

  describe('with the extension', () => {
    const { portals } = componentsConfig as unknown as { portals: Record<string, unknown> };

    beforeEach(() => {
      portals['@shopgate/recently-viewed-products/Cart'] = {};
    });

    afterEach(() => {
      delete portals['@shopgate/recently-viewed-products/Cart'];
    });

    it('leaves the cart to the extension', () => {
      setup();

      expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    });

    it('shows the products in the search', async () => {
      setup({ area: 'search' });

      expect(await screen.findByText('b a')).toBeInTheDocument();
    });
  });
});
