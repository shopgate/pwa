import { fireEvent, render, screen } from '@testing-library/react';
import ListTabs from './ListTabs';

jest.mock('@shopgate/engage/core/helpers', () => ({ i18n: { text: (key: string) => key } }));
jest.mock('@shopgate/engage/components/v2', () => ({
  ButtonBase: 'button',
  IconButton: 'button',
}));
jest.mock('../../../product/components/QuantityStepper', () => ({ SignIcon: () => null }));
jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: ({ children }: { children: unknown }) => children,
  ContextMenu: Object.assign(
    ({ children }: { children: unknown }) => children,
    { Item: 'button' }
  ),
}));

const lists = [{
  id: 'DEFAULT',
  name: 'My list',
}, {
  id: 'gifts',
  name: 'Gifts',
}];
const handlers = {
  onAdd: jest.fn(),
  onRemove: jest.fn(),
  onRename: jest.fn(),
  onSelect: jest.fn(),
};

describe('<ListTabs />', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show a tab per list and select the active one', () => {
    render(<ListTabs lists={lists} activeId="gifts" panelId="panel" {...handlers} />);

    expect(screen.getByRole('tab', { name: 'My list' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Gifts' })).toHaveAttribute('aria-selected', 'true');
  });

  it('should open a list by tapping its tab', () => {
    render(<ListTabs lists={lists} activeId="gifts" panelId="panel" {...handlers} />);
    fireEvent.click(screen.getByRole('tab', { name: 'My list' }));

    expect(handlers.onSelect).toHaveBeenCalledWith('DEFAULT');
  });

  it('should add, rename and remove lists', () => {
    render(<ListTabs lists={lists} activeId="gifts" panelId="panel" {...handlers} />);
    fireEvent.click(screen.getByRole('button', { name: 'favorites.add_list' }));
    fireEvent.click(screen.getByRole('button', { name: 'favorites.rename_list' }));
    fireEvent.click(screen.getByRole('button', { name: 'favorites.remove_list' }));

    expect(handlers.onAdd).toHaveBeenCalledTimes(1);
    expect(handlers.onRename).toHaveBeenCalledWith({
      id: 'gifts',
      name: 'Gifts',
    });
    expect(handlers.onRemove).toHaveBeenCalledWith({
      id: 'gifts',
      name: 'Gifts',
    });
  });

  it('should not remove the default list', () => {
    render(<ListTabs lists={lists} activeId="DEFAULT" panelId="panel" {...handlers} />);

    expect(screen.getByRole('button', { name: 'favorites.remove_list' })).toBeDisabled();
  });
});
