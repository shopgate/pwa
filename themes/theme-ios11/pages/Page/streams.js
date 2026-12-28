import { ACTION_PUSH, ACTION_REPLACE } from '@virtuous/conductor';
import { routeWillEnter$ } from '@shopgate/pwa-common/streams/router';
import { startPageWillEnter$ } from '../StartPage/streams';

export const pageWillEnter$ = routeWillEnter$
  .filter(({ action }) => !!action.route.params.pageId);

export const clearExpiredProducts$ = pageWillEnter$
  .merge(startPageWillEnter$)
  .filter(({ action }) =>
    [ACTION_PUSH, ACTION_REPLACE].includes(action?.historyAction));
