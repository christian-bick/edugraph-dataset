import {existsSync, renameSync} from 'node:fs';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {renameWithRetry} from './atomic-rename.ts';

vi.mock('node:fs', () => ({existsSync: vi.fn(), renameSync: vi.fn()}));
const failure = (code: string) => () => { throw Object.assign(new Error(code), {code}); };
afterEach(() => {
    vi.restoreAllMocks();
    vi.resetAllMocks();
});

describe('atomic directory publication', () => {
    it('retries the same operation on a transient sharing violation', () => {
        vi.spyOn(Atomics, 'wait').mockReturnValue('ok');
        vi.mocked(renameSync).mockImplementationOnce(failure('EPERM'));
        renameWithRetry('stage', 'final');
        expect(vi.mocked(renameSync).mock.calls).toEqual([['stage', 'final'], ['stage', 'final']]);
    });

    it.each([['EBUSY', false, 5], ['EACCES', true, 1], ['ENOENT', false, 1]] as const)(
        'bounds retries for %s and stops if the destination appeared', (code, exists, count) => {
            vi.spyOn(Atomics, 'wait').mockReturnValue('ok');
            vi.mocked(existsSync).mockReturnValue(exists);
            vi.mocked(renameSync).mockImplementation(failure(code));
            expect(() => renameWithRetry('stage', 'final')).toThrow(code);
            expect(renameSync).toHaveBeenCalledTimes(count);
        });
});
