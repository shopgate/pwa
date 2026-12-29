import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import NoSearchResults from './index';

jest.mock('@shopgate/engage/components', () => ({
  SurroundPortals: ({ portalName, children }: { portalName: string; children: ReactNode }) => (
    <section aria-label={portalName}>{children}</section>
  ),
  NoResults: ({ searchPhrase }: { searchPhrase: string }) => <p>{`no results for ${searchPhrase}`}</p>,
}));
jest.mock('@shopgate/engage/recently-viewed-products', () => ({
  RecentlyViewedProducts: ({ area }: { area: string }) => <p>{`recently viewed in ${area}`}</p>,
  useRecentlyViewedProductsOfArea: () => ({ isVisible: true }),
}));

describe('<NoSearchResults />', () => {
  it('shows the recently viewed products below the portal of the message', () => {
    render(<NoSearchResults portalName="no-results" searchPhrase="Jacke" />);

    expect(screen.getByRole('region', { name: 'no-results' })).toHaveTextContent('no results for Jacke');
    expect(screen.getByRole('region', { name: 'no-results' })).not.toHaveTextContent('recently viewed');
    expect(screen.getByText('recently viewed in search')).toBeInTheDocument();
  });
});
