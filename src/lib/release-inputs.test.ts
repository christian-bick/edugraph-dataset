import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent} from './content-identity.ts';
import {buildLabelLensRelease} from './label-lens-release.ts';
import {releaseInputs, releaseOptions} from './release-inputs.ts';
import {listUnionSpecs} from './spec-catalog.ts';

vi.mock('node:child_process', async original => ({
    ...await original<typeof import('node:child_process')>(), execFileSync: vi.fn()
}));
vi.mock('./spec-catalog.ts', () => ({listUnionSpecs: vi.fn()}));
vi.mock('./label-lens-release.ts', () => ({buildLabelLensRelease: vi.fn(), DEFAULT_LABEL_LENS_REPOSITORY: 'owner/repo'}));

const revision = 'v1.2.3-04';
const sourceSha = 'a'.repeat(40);
const pin = 'b'.repeat(64);
const args = ['--revision=' + revision, '--source-sha=' + sourceSha];

describe('release command boundary', () => {
    it('requires an independently supplied receipt only for verification', () => {
        expect(releaseOptions(['--action=prepare', ...args])).toEqual({revision, sourceSha});
        expect(releaseOptions(['--action=verify', ...args, '--digest=' + pin])).toEqual({revision, sourceSha, digest: pin});
        expect(() => releaseOptions(['--action=prepare', ...args, '--digest=' + pin])).toThrow('--digest');
        expect(() => releaseOptions(['--action=verify', ...args])).toThrow('--digest');
        expect(() => releaseOptions(['--action=verify', ...args, '--digest=foo'])).toThrow('--digest');
        expect(() => releaseOptions(['--action=verify', '--action=prepare', ...args])).toThrow('Duplicate');
    });

    it.each([[], [args[0]], [args[0], '--source-sha=main'], ['--revision=latest', args[1]]])(
        'rejects mutable or incomplete provenance %s', (...options) => {
            expect(() => releaseOptions(options)).toThrow('--revision');
        }
    );
});

describe('immutable release inputs', () => {
    let root: string;
    beforeEach(() => {
        const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5d/inputs');
        mkdirSync(scratch, {recursive: true});
        root = mkdtempSync(resolve(scratch, 'case-'));
        mkdirSync(resolve(root, 'data/release'), {recursive: true});
        writeFileSync(resolve(root, 'data/release/draw-lock.json'), 'lock');
        writeFileSync(resolve(root, 'data/release/shared-evidence.sha256'), pin + '\n');
        vi.mocked(listUnionSpecs).mockResolvedValue(['b', 'a']);
        vi.mocked(execFileSync).mockImplementation((file, args) => {
            expect(file).toBe('git');
            switch (args?.at(-1)) {
                case 'HEAD:data/release/shared-evidence.sha256': return pin + '\n';
                case 'HEAD:cache/vqa-validation': return 'reviews';
                case 'HEAD:src/validation': return 'policy';
                case 'HEAD': return '1700000000';
                default: throw new Error('Unexpected Git command.');
            }
        });
    });
    afterEach(() => {
        vi.resetAllMocks();
        rmSync(root, {recursive: true, force: true});
    });

    it('uses the Git clock, declared order and committed policy, reviews, lock and pin', async () => {
        expect(await releaseInputs(root, revision, sourceSha)).toEqual({
            revision, sourceSha, generatedAt: '2023-11-14T22:13:20.000Z', pin, specNames: ['b', 'a'],
            reviews: 'reviews', policy: 'policy', drawLock: digestContent('lock').sha256
        });
        expect(buildLabelLensRelease).toHaveBeenCalledWith({projectRoot: root, revision, sourceSha, repository: 'owner/repo'});
    });

    it('stops on an altered pin or missing lock', async () => {
        writeFileSync(resolve(root, 'data/release/shared-evidence.sha256'), 'c'.repeat(64));
        await expect(releaseInputs(root, revision, sourceSha)).rejects.toThrow('differs');
        rmSync(resolve(root, 'data/release/draw-lock.json'));
        await expect(releaseInputs(root, revision, sourceSha)).rejects.toThrow('release inputs');
    });

    it('fails before generation without a valid release selection', async () => {
        for (const names of [[], ['../a']]) {
            vi.mocked(listUnionSpecs).mockResolvedValue(names);
            await expect(releaseInputs(root, revision, sourceSha)).rejects.toThrow('release module');
        }
    });
});
