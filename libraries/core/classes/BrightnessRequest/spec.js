/* eslint-disable import/named */
import {
  mockedSetCommandName,
  mockedSetLibVersion,
  mockedDispatch,
  triggerDispatchError,
} from '../AppCommand';
/* eslint-enable import/named */

const mockedAddCallback = jest.fn();
jest.mock('../Event', () => ({
  addCallback: (...args) => {
    mockedAddCallback(...args);
  },
}));

jest.mock('../AppCommand');

const mockedLoggerError = jest.fn();
jest.mock('../../helpers', () => ({
  logger: {
    error: (...args) => {
      mockedLoggerError(...args);
    },
  },
}));

describe('BrightnessRequest', () => {
  /* eslint-disable global-require */
  const brightnessRequest = require('./index').default;
  const { BrightnessRequest } = require('./index');
  /* eslint-enable global-require */

  beforeEach(() => {
    mockedLoggerError.mockClear();
    mockedAddCallback.mockClear();
    mockedSetCommandName.mockClear();
    mockedSetLibVersion.mockClear();
    mockedDispatch.mockClear();

    // Reset the queue for each test
    brightnessRequest.responseQueue = [];
  });

  it('should export an already instantiated class', () => {
    expect(brightnessRequest).toBeInstanceOf(BrightnessRequest);
    expect(brightnessRequest.responseQueue).toEqual([]);
  });

  it('should dispatch a command and prepare a handler for response', async () => {
    const request = brightnessRequest.dispatch();

    expect(mockedSetCommandName).toHaveBeenCalled();
    expect(mockedSetCommandName).toHaveBeenLastCalledWith('getCurrentBrightness');
    expect(mockedSetLibVersion).toHaveBeenCalledTimes(1);
    expect(mockedSetLibVersion).toHaveBeenLastCalledWith('17.0');
    expect(mockedDispatch).toHaveBeenCalledTimes(1);

    brightnessRequest.handleResponse({ brightness: 100 });

    await expect(request).resolves.toBe(100);
    expect(brightnessRequest.responseQueue).toHaveLength(0);
  });

  it('should handle two parallel requests as expected', async () => {
    // Prepare two requests
    const requestOne = brightnessRequest.dispatch();
    const requestTwo = brightnessRequest.dispatch();

    // Check if the queue looks like expected
    expect(brightnessRequest.responseQueue).toHaveLength(2);

    // Simulate incoming of the first event
    brightnessRequest.handleResponse({ brightness: 100 });
    await expect(requestOne).resolves.toBe(100);
    expect(brightnessRequest.responseQueue).toHaveLength(1);

    brightnessRequest.handleResponse({ brightness: 80 });
    await expect(requestTwo).resolves.toBe(80);
    expect(brightnessRequest.responseQueue).toHaveLength(0);
  });

  it('should reject a promise when response is not valid', (done) => {
    const assertError = new Error('Did not reject');
    brightnessRequest.dispatch()
      .then(() => {
        throw assertError;
      })
      .catch((e) => {
        expect(e).not.toBe(assertError);
        done();
      });

    brightnessRequest.handleResponse({ brightnessFFOFOF: 100 });
  });

  it('should reject a promise when the command dispatch failed', async () => {
    // Configure the AppCommand mock to respolve with an error.
    triggerDispatchError();

    await expect(brightnessRequest.dispatch()).rejects.toThrow('getCurrentBrightness');
    expect(brightnessRequest.responseQueue).toHaveLength(0);
    expect(mockedDispatch).toHaveBeenCalledTimes(1);
  });

  it('should handle incoming events which did not have a dispatch', () => {
    const result = brightnessRequest.handleResponse({ brightness: 100 });
    expect(result).toBe(undefined);
    expect(mockedLoggerError).toHaveBeenCalledTimes(1);
  });
});
