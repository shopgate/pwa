import { act, render } from '@testing-library/react';
import { applyAppTexts } from '../../helpers/appTexts';
import AppTextsPreviewBridge from './AppTextsPreviewBridge';
import type { AppTextsPreviewMessage } from './types';

const mockedSendToParent = jest.fn();

/**
 * Holds the callback the bridge registered with useIframeMessenger, so tests can simulate an
 * incoming message without going through postMessage.
 */
let onMessage: (data: AppTextsPreviewMessage) => void;

jest.mock('@shopgate/engage/admin-preview/hooks', () => ({
  useIframeMessenger: (callback: typeof onMessage) => {
    onMessage = callback;
    return { sendToParent: mockedSendToParent };
  },
}));

jest.mock('../../helpers/appTexts', () => ({
  createAppTextsPreviewReadyMessage: () => ({
    type: 'appTextsPreviewReady',
    payload: {
      features: ['appTexts'],
      buildLocale: 'en-gb',
      buildFile: 'en-US',
    },
  }),
  applyAppTexts: jest.fn(() => ({
    type: 'appTextsApplied',
    payload: {
      locale: 'en-gb',
      invalidKeys: [],
    },
  })),
}));

describe('engage > admin-preview > AppTextsPreviewBridge', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should announce readiness on mount', () => {
    render(<AppTextsPreviewBridge />);

    expect(mockedSendToParent).toHaveBeenCalledWith({
      type: 'appTextsPreviewReady',
      payload: {
        features: ['appTexts'],
        buildLocale: 'en-gb',
        buildFile: 'en-US',
      },
    });
  });

  it('should apply every draft and answer the admin', () => {
    const texts = { 'en-gb': { 'cart.title': 'Basket' } };

    render(<AppTextsPreviewBridge />);
    act(() => {
      onMessage({
        type: 'receiveAppTexts',
        payload: { texts },
      });
    });

    expect(applyAppTexts).toHaveBeenCalledWith(texts);
    expect(mockedSendToParent).toHaveBeenLastCalledWith({
      type: 'appTextsApplied',
      payload: {
        locale: 'en-gb',
        invalidKeys: [],
      },
    });
  });
});
