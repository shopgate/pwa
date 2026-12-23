import { useEffect, useRef } from 'react';
import { router, stack } from '@virtuous/conductor';
import type { Actions } from '@virtuous/conductor';

interface BackHandler {
  routeId: string;
  onBack: () => void;
}

interface HistoryLocation {
  state?: { route?: { id: string } } | null;
}

let handlers: BackHandler[] = [];
let pendingHandler: BackHandler | null = null;
let hasEntryBelowFirstRoute = false;

/**
 * Adds a history entry below the first route. Without it, going back from there would leave the
 * page or exit the app before a back handler can run.
 */
const addEntryBelowFirstRoute = () => {
  if (router.routeIndex !== 0 || hasEntryBelowFirstRoute) {
    return;
  }

  const { state } = window.history;

  window.history.replaceState({
    ...state,
    belowFirstRoute: true,
  }, '');
  window.history.pushState(state, '');
  hasEntryBelowFirstRoute = true;
};

/**
 * Runs a callback instead of the back navigation, e.g. for the Android back button. When several
 * are enabled, only the latest one runs.
 * @param enabled Whether the callback replaces the back navigation right now.
 * @param onBack The callback.
 */
export const useBackHandler = (enabled: boolean, onBack: () => void) => {
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const handler = {
      routeId: router.getCurrentRoute().id,
      onBack: () => onBackRef.current(),
    };

    handlers.push(handler);
    addEntryBelowFirstRoute();

    return () => {
      handlers = handlers.filter(entry => entry !== handler);
    };
  }, [enabled]);
};

const isBelowCurrentRoute = (location: HistoryLocation) => {
  const routeIds = Array.from(stack.getAll().keys());
  const index = routeIds.indexOf(location.state?.route?.id ?? '');

  return index !== -1 && index < router.routeIndex;
};

/**
 * Checks a history event for a back navigation that a back handler replaces.
 * @param location The new history location.
 * @param action The history action.
 * @returns Whether the router has to ignore the event.
 */
export const interceptBack = (location: HistoryLocation, action: Actions) => {
  if (pendingHandler) {
    if (isBelowCurrentRoute(location)) {
      window.history.go(1);
      return true;
    }

    const { onBack } = pendingHandler;
    pendingHandler = null;
    onBack();
    return true;
  }

  const nextRoute = stack.getByIndex(router.routeIndex + 1);
  const isForward = !!nextRoute && nextRoute.id === location.state?.route?.id;

  if (action !== 'POP' || !router.nativeEvent || isForward) {
    return false;
  }

  const currentRoute = router.getCurrentRoute();
  const handler = handlers.filter(({ routeId }) => routeId === currentRoute.id).pop();

  if (handler) {
    pendingHandler = handler;
    window.history.go(1);
    return true;
  }

  if (router.routeIndex === 0 && window.history.state?.belowFirstRoute) {
    hasEntryBelowFirstRoute = false;
    window.history.replaceState(null, '', currentRoute.location);
    window.history.go(-1);
    return true;
  }

  return false;
};
