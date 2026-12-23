import React from 'react';
import noop from 'lodash/noop';

export const ViewContext = React.createContext({
  top: null,
  bottom: null,
  ariaHidden: false,
  set: noop,
  setTop: noop,
  setBottom: noop,
  setContentRef: noop,
  contentRef: /** @type {{ current: HTMLElement | Window | null } | undefined} */ (undefined),
  getContentRef: () => ({ current: null }),
  scrollTop: noop,
  setAriaHidden: noop,
});
