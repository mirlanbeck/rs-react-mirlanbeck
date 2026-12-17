import { describe, expect, it } from 'vitest';

import { toErrorMessage } from './errorMessage';

describe('toErrorMessage', () => {
  it('returns the message of an Error', () => {
    expect(toErrorMessage(new Error('City not found'))).toBe('City not found');
  });

  it('returns a fallback message for anything that is not an Error', () => {
    expect(toErrorMessage('boom')).toBe('Could not load weather. Please try again.');
  });
});
