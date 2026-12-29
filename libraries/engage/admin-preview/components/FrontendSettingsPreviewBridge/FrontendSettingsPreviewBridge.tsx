import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useIframeMessenger } from '@shopgate/engage/admin-preview/hooks';
import {
  ALLOWED_ADMIN_PREVIEW_ORIGINS,
  PREVIEW_READY_MESSAGE,
  PREVIEW_STATUS_BAR_STYLE_EVENT,
  PREVIEW_STYLING_APPLIED_EVENT,
} from '@shopgate/engage/admin-preview/constants';
import { receiveAppSettings } from '@shopgate/engage/settings/action-creators/appSettings';
import { getTypographyFontCssUrls } from '@shopgate/engage/settings/selectors/appSettings';
import { logger } from '@shopgate/engage/core/helpers';
import { UIEvents } from '@shopgate/engage/core/events';
import { getIconCatalog } from '@shopgate/engage/icons/helpers/catalog';
import { getNavigationCatalog } from '@shopgate/engage/navigation/registry';
// Imported via their module paths, since the "styles" barrel pulls in the ThemeProvider which
// renders this component, and would therefore create a circular import.
import useColorScheme from '@shopgate/engage/styles/theme/hooks/useColorScheme';
import { loadFontCss } from '@shopgate/engage/styles/helpers/loadFontCss';
import SimulatedInsetTop from '@shopgate/engage/development/components/SimulatedInsets/SimulatedInsetTop';
import type { SimulatedInsetTopProps } from '@shopgate/engage/development/components/SimulatedInsets/SimulatedInsetTop';
import SimulatedInsetBottom from '@shopgate/engage/development/components/SimulatedInsets/SimulatedInsetBottom';
import {
  getInitialFrontendSettingsCustomCss,
  getInitialFrontendSettingsStyling,
  hasInitialFrontendSettings,
} from '../../initialization/_internal/initialFrontendSettings';
import type {
  FrontendSettingsPreviewBridgeMessage,
  FrontendSettingsStyling,
  PreviewDevicePose,
} from './types';
import {
  applyPreviewDevice,
  getOrCreateStyleTag,
  parsePreviewPose,
  removeStyleTag,
  serializePreviewCss,
} from './helpers';
import ElementPicker from '../ElementPicker';

/**
 * Bridge that connects the app to the admin frontend settings preview. It listens for messages from
 * the parent window and applies the received styling, app settings and color scheme while in
 * preview mode. On request it lets the merchant pick an element to find its classes.
 */
const FrontendSettingsPreviewBridge = () => {
  const [styling, setStyling] = useState<FrontendSettingsStyling | null>(
    getInitialFrontendSettingsStyling
  );
  const [customCss, setCustomCss] = useState<string | null>(getInitialFrontendSettingsCustomCss);
  const [applied, setApplied] = useState(hasInitialFrontendSettings);
  const [isPickingElement, setIsPickingElement] = useState(false);
  const [highlightedSelector, setHighlightedSelector] = useState<string | null>(null);
  const [previewPose, setPreviewPose] = useState<PreviewDevicePose | null>(null);
  const [reportedStatusBarStyle, setReportedStatusBarStyle] = useState<
    SimulatedInsetTopProps['statusBarStyle'] | null
  >(null);
  const announcedRef = useRef(false);
  const fontCssSyncRef = useRef<Promise<void>>(Promise.resolve());
  const dispatch = useDispatch();
  const { mode, setMode, modes } = useColorScheme();
  const fontCssUrls = useSelector(getTypographyFontCssUrls);

  const { sendToParent } = useIframeMessenger<FrontendSettingsPreviewBridgeMessage>((data) => {
    if (data.type === 'receiveFrontendSettings') {
      // Dispatched before the local state, because the font css urls are derived from it. A message
      // listener runs outside React's batching, so setting `applied` first would announce the
      // preview against the previous urls.
      if (data.payload?.appSettings) {
        dispatch(receiveAppSettings(data.payload.appSettings));
      }

      setStyling(data.payload?.styling ?? null);
      setCustomCss(data.payload?.customCss ?? null);
      setApplied(true);
    }

    if (data.type === 'requestIconCatalog') {
      sendToParent({
        type: 'iconCatalog',
        payload: getIconCatalog(),
      });
    }

    if (data.type === 'requestNavigationCatalog') {
      sendToParent({
        type: 'navigationCatalog',
        payload: getNavigationCatalog(),
      });
    }

    if (data.type === 'setColorScheme') {
      const colorScheme = data.payload?.colorScheme;

      // setMode rejects unsupported schemes as well, but this message arrives from another origin,
      // so it is worth naming the admin as the source of the bad value. The `colorScheme` guard also
      // narrows away the defensive `undefined`, so the check and `setMode` typecheck strictly.
      if (!colorScheme || !modes.includes(colorScheme)) {
        logger.warn(`FrontendSettingsPreviewBridge: received unsupported color scheme "${colorScheme}"`);
        return;
      }

      setMode(colorScheme);
    }

    if (data.type === 'setPreviewDevice') {
      const receivedPose: unknown = data.payload?.pose;
      const pose = parsePreviewPose(receivedPose);

      if (!pose && receivedPose !== undefined && receivedPose !== null) {
        logger.warn('FrontendSettingsPreviewBridge: received a malformed device pose');
      }

      applyPreviewDevice(data.payload && {
        platform: data.payload.platform,
        pose,
      });
      setPreviewPose(pose);
    }

    if (data.type === 'setElementPicker') {
      setIsPickingElement(!!data.payload?.active);
    }

    if (data.type === 'highlightSelector') {
      const selector = data.payload?.selector;

      setHighlightedSelector(typeof selector === 'string' && selector ? selector : null);
    }
  }, ALLOWED_ADMIN_PREVIEW_ORIGINS);

  const handlePick = useCallback((selectors: string[]) => {
    setIsPickingElement(false);
    sendToParent({
      type: 'elementPicked',
      payload: { selectors },
    });
  }, [sendToParent]);

  const handleCancelPick = useCallback(() => {
    setIsPickingElement(false);
    sendToParent({ type: 'elementPickerStopped' });
  }, [sendToParent]);

  useEffect(() => {
    sendToParent(PREVIEW_READY_MESSAGE);
  }, [sendToParent]);

  // App start already loaded the configured files. This keeps them in sync while the merchant
  // edits, since loadFontCss adds, keeps and removes link tags to match the urls it is given.
  useEffect(() => {
    fontCssSyncRef.current = loadFontCss(fontCssUrls);
  }, [fontCssUrls]);

  useEffect(() => {
    UIEvents.addListener(PREVIEW_STATUS_BAR_STYLE_EVENT, setReportedStatusBarStyle);

    return () => {
      UIEvents.removeListener(PREVIEW_STATUS_BAR_STYLE_EVENT, setReportedStatusBarStyle);
    };
  }, []);

  useEffect(() => {
    const previewCss = serializePreviewCss(styling, customCss);

    if (previewCss) {
      getOrCreateStyleTag().textContent = previewCss;
    } else {
      removeStyleTag();
    }

    UIEvents.emit(PREVIEW_STYLING_APPLIED_EVENT);
  }, [styling, customCss]);

  // Declared after the styling and font effects so both have run for the applied payload before the
  // admin is told it can drop its overlay - effects run in declaration order, and React defers them
  // until after the browser painted. The font sync is awaited on top: app start already waited for
  // the configured files, but when it timed out the first payload can introduce one here, and
  // announcing before it loaded would expose the fallback font repaint the overlay exists to hide.
  useEffect(() => {
    if (!applied || announcedRef.current) {
      return;
    }

    announcedRef.current = true;

    fontCssSyncRef.current.then(() => {
      sendToParent({ type: 'frontendSettingsPreviewApplied' });
    });
  }, [applied, sendToParent]);

  useEffect(() => () => {
    removeStyleTag();
    applyPreviewDevice();
  }, []);

  return (
    <>
      <ElementPicker
        active={isPickingElement}
        highlightSelector={highlightedSelector}
        onPick={handlePick}
        onCancel={handleCancelPick}
      />
      {previewPose && (
        <SimulatedInsetTop
          pose={previewPose}
          statusBarStyle={reportedStatusBarStyle ?? (mode === 'dark' ? 'light' : 'dark')}
        />
      )}
      {previewPose?.hasHomeIndicator && <SimulatedInsetBottom />}
    </>
  );
};

export default FrontendSettingsPreviewBridge;
