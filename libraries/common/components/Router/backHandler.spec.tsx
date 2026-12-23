import type { ComponentType, ReactNode } from 'react';
import ReactDOM from 'react-dom';
import { act, render } from '@testing-library/react';
import { router } from '@virtuous/conductor';
import RouterComponent from './index';
import { useBackHandler } from './backHandler';

jest.mock('./connector', () => (component: unknown) => component);
jest.mock('@shopgate/engage/core', () => ({
  hasWebBridge: () => true,
}));
jest.mock('../../subscriptions/helpers/handleLinks', () => ({
  sanitizeLink: (link: string) => link,
}));

const Router = RouterComponent as unknown as ComponentType<{ children: ReactNode }>;

const onBack = jest.fn();
const onBackSecond = jest.fn();

interface OverlayProps {
  open: boolean;
  callback?: () => void;
}

const Overlay = ({ open, callback = onBack }: OverlayProps) => {
  useBackHandler(open, callback);
  return null;
};

const wait = () => act(async () => {
  await new Promise((resolve) => { setTimeout(resolve, 50); });
});

const goBack = async () => {
  window.history.back();
  await wait();
};

const push = async (pathname: string) => {
  router.push({ pathname } as unknown as Parameters<typeof router.push>[0]);
  await wait();
};

describe('useBackHandler', () => {
  beforeAll(() => {
    router.register('/', null);
    router.register('/product', null);
    router.register('/cart', null);
    ReactDOM.render(<Router><div /></Router>, document.createElement('div'));
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('replaces the back navigation while it is enabled', async () => {
    const { rerender } = render(<Overlay open={false} />);

    await push('/product');
    rerender(<Overlay open />);
    await goBack();

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(router.getCurrentRoute().pathname).toBe('/product');
    expect(window.location.pathname).toBe('/product');

    rerender(<Overlay open={false} />);
    await goBack();

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(router.getCurrentRoute().pathname).toBe('/');
    expect(window.location.pathname).toBe('/');
  });

  it('runs only the latest one', async () => {
    render((
      <>
        <Overlay open />
        <Overlay open callback={onBackSecond} />
      </>
    ));
    await goBack();

    expect(onBackSecond).toHaveBeenCalledTimes(1);
    expect(onBack).not.toHaveBeenCalled();
  });

  it('replaces the back navigation on the first route', async () => {
    render(<Overlay open />);

    expect(router.routeIndex).toBe(0);
    await goBack();

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(router.getCurrentRoute().pathname).toBe('/');
  });

  it('does not replace navigations of the app', async () => {
    render(<Overlay open />);

    await push('/product');
    await push('/cart');
    router.pop({} as unknown as Parameters<typeof router.pop>[0]);
    await wait();

    expect(onBack).not.toHaveBeenCalled();
    expect(router.getCurrentRoute().pathname).toBe('/product');
  });

  it('ignores an overlay of another route', async () => {
    render(<Overlay open />);

    await push('/cart');
    await goBack();

    expect(onBack).not.toHaveBeenCalled();
    expect(router.getCurrentRoute().pathname).toBe('/product');
  });

  it('stays on the page when the browser goes back several pages', async () => {
    await push('/cart');
    render(<Overlay open />);
    window.history.go(-2);
    await wait();

    expect(onBack).toHaveBeenCalledTimes(1);
    expect(router.getCurrentRoute().pathname).toBe('/cart');
    expect(window.location.pathname).toBe('/cart');
  });
});
