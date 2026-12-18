import { keepMediumInRange } from './keepMediumInRange';

describe('keepMediumInRange', () => {
  it('keeps a medium value between small and large', () => {
    const values = {
      small: 2,
      medium: 3,
      large: 4,
    };

    expect(keepMediumInRange(values)).toBe(values);
  });

  it('lowers a medium value above large', () => {
    expect(keepMediumInRange({
      small: 1,
      medium: 3,
      large: 2,
    })).toEqual({
      small: 1,
      medium: 2,
      large: 2,
    });
  });

  it('raises a medium value below small', () => {
    expect(keepMediumInRange({
      small: 3,
      medium: 2,
      large: 5,
    })).toEqual({
      small: 3,
      medium: 3,
      large: 5,
    });
  });

  it('follows small when large is below small', () => {
    expect(keepMediumInRange({
      small: 3,
      medium: 3,
      large: 2,
    })).toEqual({
      small: 3,
      medium: 3,
      large: 2,
    });
  });

  it('leaves values without a medium value alone', () => {
    const values = {
      small: 2,
      large: 4,
    };

    expect(keepMediumInRange(values)).toBe(values);
  });

  it('only clamps against the sizes that are set', () => {
    expect(keepMediumInRange({
      small: 4,
      medium: 3,
    })).toEqual({
      small: 4,
      medium: 4,
    });
    expect(keepMediumInRange({
      medium: 3,
      large: 2,
    })).toEqual({
      medium: 2,
      large: 2,
    });
  });
});
