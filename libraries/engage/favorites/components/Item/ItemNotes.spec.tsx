import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { EntryListContext } from '../../../components/EntryCard';
import ItemNotes from './ItemNotes';

const mockCutText = jest.fn();

jest.mock('@shopgate/engage/core/hooks', () => ({ useAppSelector: () => true }));
jest.mock('@shopgate/engage/core/helpers', () => ({ i18n: { text: (key: string) => key } }));
jest.mock('@shopgate/engage/components/v2', () => ({ ButtonBase: 'button' }));
jest.mock('@shopgate/engage/components', () => {
  const { useEffect } = jest.requireActual('react');

  return {
    ChevronIcon: () => null,
    Ellipsis: ({ children }: { children: ReactNode }) => {
      useEffect(() => { mockCutText(); }, []);
      return children;
    },
  };
});
jest.mock('../../../components/EntryCard', () => ({ EntryListContext: jest.requireActual('react').createContext({ columns: 1 }) }));

/**
 * Renders a comment in a list.
 * @param columns The number of columns of the list.
 * @returns The comment.
 */
const getNotes = (columns: number) => (
  <EntryListContext.Provider value={{
    columns,
    isShown: { current: true },
  }}
  >
    <ItemNotes notes="For Anna" onClick={jest.fn()} />
  </EntryListContext.Provider>
);

describe('<ItemNotes />', () => {
  it('should shorten the comment again when the cards get another width', () => {
    const { rerender } = render(getNotes(1));
    rerender(getNotes(2));

    expect(mockCutText).toHaveBeenCalledTimes(2);
  });
});
