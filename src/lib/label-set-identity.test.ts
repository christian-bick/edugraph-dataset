import {expect, it} from 'vitest';
import {labelSetHash, labelSetKey} from './label-set-identity.ts';

it('retains the published target suffix across ordering and duplicates', () => {
    expect(labelSetHash([])).toBe('741638a5');
    expect(labelSetHash(['B', 'A', 'B'])).toBe('c4a4e748');
    expect(labelSetHash(['A', 'B'])).toBe('c4a4e748');
});

it('keeps literal delimiters and empty labels distinct', () => {
    expect(labelSetKey(['a|b'])).not.toBe(labelSetKey(['a', 'b']));
    expect(labelSetKey([''])).not.toBe(labelSetKey([]));
});
