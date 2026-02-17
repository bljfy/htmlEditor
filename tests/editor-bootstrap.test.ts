import { describe, expect, it } from 'vitest';
import { startEditor } from '../src/index.js';

describe('startEditor', () => {
  it('returns bootstrap-ready message', () => {
    expect(startEditor()).toBe('ui-editor bootstrap ready');
  });
});
