import type { ComponentType } from 'react';
import { NoResults as UntypedNoResults, SurroundPortals } from '@shopgate/engage/components';
import {
  RecentlyViewedProducts,
  useRecentlyViewedProductsOfArea,
} from '@shopgate/engage/recently-viewed-products';
import { makeStyles } from '@shopgate/engage/styles';

const NoResults = UntypedNoResults as unknown as ComponentType<Record<string, unknown>>;

const useStyles = makeStyles()(theme => ({
  compact: {
    height: 'auto',
    padding: theme.spacing(2, 0),
    '& .no-results__image': {
      width: 148,
    },
  },
}));

interface Props {
  /** The portal around the message. */
  portalName: string;
  portalProps?: Record<string, unknown>;
  searchPhrase: string;
}

/**
 * The message of a search without results, with the recently viewed products below.
 * @param props The component props.
 * @param props.portalName The portal around the message.
 * @param props.portalProps The props of the portal.
 * @param props.searchPhrase The search phrase.
 * @returns The message and the products.
 */
const NoSearchResults = ({ portalName, portalProps, searchPhrase }: Props) => {
  const { classes } = useStyles();
  const { isVisible } = useRecentlyViewedProductsOfArea('search');

  return (
    <>
      <SurroundPortals portalName={portalName} portalProps={portalProps}>
        <NoResults
          headlineText="search.no_result.heading"
          bodyText="search.no_result.body"
          searchPhrase={searchPhrase}
          className={isVisible ? classes.compact : null}
        />
      </SurroundPortals>
      <RecentlyViewedProducts area="search" />
    </>
  );
};

export default NoSearchResults;
