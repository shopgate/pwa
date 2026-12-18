import { createPortal } from 'react-dom';
import { ResponsiveContainer } from '@shopgate/engage/components';
import { makeStyles, getBarClearance } from '@shopgate/engage/styles';
import { useFilterPage } from '@shopgate/engage/filter/hooks';
import ApplyButton from '../ApplyButton';
import ResetButton from '../ResetButton';

const useStyles = makeStyles()(theme => ({
  bar: {
    display: 'flex',
    gap: theme.spacing(1.5),
    padding: theme.spacing(1.5, 2),
    background: theme.palette.background.surface,
    boxShadow: '0 -4px 5px -2px rgba(0, 0, 0, 0.1)',
    position: 'relative',
    zIndex: 2,
    paddingBottom: `calc(${theme.spacing(1.5)}px + ${theme.layout.safeArea.bottom})`,
    paddingLeft: `calc(${theme.spacing(2)}px + ${getBarClearance(theme.layout, 'bottomBar', 'left')})`,
    paddingRight: `calc(${theme.spacing(2)}px + ${getBarClearance(theme.layout, 'bottomBar', 'right')})`,
    [theme.breakpoints.up('md')]: {
      justifyContent: 'space-between',
      padding: theme.spacing(1.5, 4),
      paddingBottom: `calc(${theme.spacing(1.5)}px + ${theme.layout.safeArea.bottom})`,
      paddingLeft: `calc(${theme.spacing(4)}px + ${getBarClearance(theme.layout, 'bottomBar', 'left')})`,
      paddingRight: `calc(${theme.spacing(4)}px + ${getBarClearance(theme.layout, 'bottomBar', 'right')})`,
    },
  },
  apply: {
    flex: 2,
    [theme.breakpoints.up('md')]: {
      '&&': {
        flex: 'none',
        width: 'auto',
        minWidth: 280,
      },
    },
  },
  reset: {
    flex: 1,
    [theme.breakpoints.up('md')]: {
      '&&': {
        flex: 'none',
        width: 'auto',
        minWidth: 160,
      },
    },
  },
}));

/**
 * The filter button bar renders the "View Results" and "Clear all" buttons in a sticky bar at the
 * bottom of the screen. It's rendered into the app footer via a portal.
 * @returns The rendered component, or `null` when the app footer is not available.
 */
const FilterButtonBar = () => {
  const { classes, cx } = useStyles();
  const {
    hasChanged,
    resetPossible,
    applyFilters,
    resetAllFilters,
  } = useFilterPage();

  const domElement = typeof document !== 'undefined'
    ? document.getElementById('AppFooter')
    : null;

  if (!domElement) {
    return null;
  }

  return createPortal(
    <ResponsiveContainer appAlways breakpoint="<sm">
      <div className={cx(classes.bar, 'engage__filter-page__button-bar')}>
        <ResetButton
          className={cx(classes.reset, 'engage__filter-page__reset-button')}
          disabled={!resetPossible}
          onClick={resetAllFilters}
        />
        <ApplyButton
          className={cx(classes.apply, 'engage__filter-page__apply-button')}
          disabled={!hasChanged}
          onClick={applyFilters}
        />
      </div>
    </ResponsiveContainer>,
    domElement
  );
};

export default FilterButtonBar;
