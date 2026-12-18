// FEATURES
const SEARCH = 'search';

// CONTENTS
const SUGGESTIONS = 'suggestions';
const SUGGESTION_ITEM = 'suggestion-item';
const SUGGESTION_ITEM_CONTENT = 'suggestion-item-content';

export const SEARCH_SUGGESTIONS = `${SEARCH}.${SUGGESTIONS}`;
export const SEARCH_SUGGESTION_ITEM = `${SEARCH}.${SUGGESTION_ITEM}`;
export const SEARCH_SUGGESTION_ITEM_CONTENT = `${SEARCH}.${SUGGESTION_ITEM_CONTENT}`;
export const PERSISTENT_SEARCH_BAR = 'persistent-search-bar';
export const PERSISTENT_SEARCH_BAR_BEFORE = `${PERSISTENT_SEARCH_BAR}.before`;
export const PERSISTENT_SEARCH_BAR_AFTER = `${PERSISTENT_SEARCH_BAR}.after`;
export const PERSISTENT_SEARCH_BAR_INPUT_WRAPPER = `${PERSISTENT_SEARCH_BAR}.input.wrapper`;

export const SEARCH_OVERLAY = `${SEARCH}.overlay`;
export const SEARCH_OVERLAY_HEADER = `${SEARCH_OVERLAY}.header`;
export const SEARCH_OVERLAY_IDLE = `${SEARCH_OVERLAY}.idle`;
export const SEARCH_OVERLAY_HISTORY = `${SEARCH_OVERLAY}.history`;
export const SEARCH_OVERLAY_RESULTS = `${SEARCH_OVERLAY}.results`;
export const SEARCH_OVERLAY_NO_RESULTS = `${SEARCH_OVERLAY}.no-results`;
