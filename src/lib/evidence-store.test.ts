import {
    existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync
} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {digestContent, digestIdentity} from './content-identity.ts';
import {
    activeProjectPin, copyEvidenceSnapshot, drawLockPath, evidenceImagePath, evidenceRoot, publishEvidenceStore,
    putEvidenceImage, readEvidenceId, readEvidenceStore, readReleasePin, releasePinPath, withEvidenceStage, withEvidenceWriter
} from './evidence-store.ts';

vi.mock('node:fs', async importOriginal => {
    const fs = await importOriginal<typeof import('node:fs')>();
    return {...fs, lstatSync: vi.fn(fs.lstatSync), renameSync: vi.fn(fs.renameSync), writeFileSync: vi.fn(fs.writeFileSync)};
});

const scratch = fileURLToPath(new URL('../../temp/iqb-consolidation/5e/retention/', import.meta.url));
let fixture: string;
let store: string;
let source: string;
let destination: string;
const expected = digestContent('pixels');
const manifest = {samples: [{image: expected}], plan: {version: 1, hash: 'keep field order'}};
const manifestFile = (root: string, id: string) => resolve(root, 'manifests', `${id}.json`);

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    fixture = mkdtempSync(resolve(scratch, 'store-'));
    store = resolve(fixture, 'store');
    destination = resolve(fixture, 'import');
    source = resolve(fixture, 'image.png');
    writeFileSync(source, 'pixels');
});

afterEach(() => {
    vi.resetAllMocks();
    rmSync(fixture, {recursive: true, force: true});
});

function seed() {
    putEvidenceImage(store, source, expected);
    return publishEvidenceStore(store, null, manifest);
}

describe('shared evidence storage', () => {
    it('requires an active pin for readers even on a plain project and provides recovery instructions', () => {
        const root = evidenceRoot(fixture);
        expect(readEvidenceId(root)).toBeNull();
        expect(() => activeProjectPin(fixture)).toThrow(/Missing shared evidence pointer.*--action=restore.*--from-lock/);
        expect(existsSync(root)).toBe(false);
        const {id} = publishEvidenceStore(root, null, {samples: []});
        expect(activeProjectPin(fixture)).toBe(id);
        mkdirSync(resolve(fixture, 'data/release'), {recursive: true});
        writeFileSync(releasePinPath(fixture), id + '\n');
        expect(() => readReleasePin(fixture)).toThrow('release draw lock');
        writeFileSync(drawLockPath(fixture), '{}');
        expect(readReleasePin(fixture)).toBe(id);
        writeFileSync(releasePinPath(fixture), '../invalid');
        expect(() => readReleasePin(fixture)).toThrow('valid pin');
    });

    it('registers staging under the writer lock, keeping it visible across asynchronous work and publication', async () => {
        const result = await withEvidenceStage(store, null, async stage => {
            expect(existsSync(resolve(store, 'writer.lock'))).toBe(false);
            await Promise.resolve();
            expect(existsSync(stage)).toBe(true);
            const snapshot = seed();
            expect(existsSync(stage)).toBe(true);
            return snapshot;
        });
        expect(readEvidenceId(store)).toBe(result.id);
        expect(readdirSync(store).sort()).toEqual(['current.json', 'images', 'manifests']);
        await expect(withEvidenceStage(store, null, async () => 0)).rejects.toThrow('snapshot changed');
        await withEvidenceWriter(store, result.id, () =>
            expect(withEvidenceStage(store, result.id, async () => 0)).rejects.toThrow('Another shared evidence writer'));
        await expect(withEvidenceStage(store, result.id, async stage => {
            writeFileSync(resolve(stage, 'incomplete'), 'pixels');
            throw new Error('render failure');
        })).rejects.toThrow('render failure');
        expect(readdirSync(store).sort()).toEqual(['current.json', 'images', 'manifests']);
    });

    it('passes an immutable audited snapshot to export without loading a second copy', () => {
        const {id} = seed();
        const pinned = readEvidenceStore<typeof manifest>(store, id)!;
        expect(() => { pinned.manifest.plan.version++; }).toThrow();
        expect(Object.isFrozen(pinned.manifest.samples)).toBe(true);
        rmSync(manifestFile(store, id));
        expect(copyEvidenceSnapshot(store, destination, pinned)).toBe(pinned);
        expect(readEvidenceStore(destination, id)).toEqual(pinned);
        expect(() => copyEvidenceSnapshot(store, destination, {...pinned, manifest: {samples: []}})).toThrow('Noncanonical');
    });

    it('keeps the pin stable through a derived output swap and releases the lock on failure', () => {
        const first = seed();
        expect(() => withEvidenceWriter(store, first.id, () => {
            expect(() => publishEvidenceStore(store, first.id, {})).toThrow('Another shared evidence writer');
            throw new Error('interrupted swap');
        })).toThrow('interrupted swap');
        expect(readEvidenceId(store)).toBe(first.id);
        expect(existsSync(resolve(store, 'writer.lock'))).toBe(false);
    });

    it('pins JSON by content and preserves canonical replay order, independent of the source dataset', () => {
        expect(readEvidenceStore(store)).toBeNull();
        const first = seed();
        expect(first.id).toBe(digestIdentity(manifest));
        expect(readEvidenceId(store)).toBe(first.id);
        expect(readEvidenceStore(store)).toEqual(first);
        const imagePath = evidenceImagePath(store, expected.sha256);
        expect(putEvidenceImage(store, source)).toEqual(expected);
        expect(publishEvidenceStore(store, first.id, structuredClone(manifest))).toEqual(first);
        expect(readdirSync(resolve(store, 'images'))).toEqual([`${expected.sha256}.png`]);
        expect(renameSync).toHaveBeenCalledTimes(3);
        writeFileSync(source, 'source replaced');
        expect(readFileSync(imagePath, 'utf8')).toBe('pixels');
    });

    it('requires an uncontested lock and the exact prior ID, including on the first write', () => {
        const lock = resolve(store, 'writer.lock');
        mkdirSync(store);
        writeFileSync(lock, 'existing writer');
        expect(() => publishEvidenceStore(store, null, {})).toThrow('Another shared evidence writer');
        expect(readFileSync(lock, 'utf8')).toBe('existing writer');
        rmSync(lock);
        const first = seed();
        expect(() => publishEvidenceStore(store, null, {})).toThrow('snapshot changed');
        const next = publishEvidenceStore(store, first.id, {samples: []});
        expect(() => publishEvidenceStore(store, first.id, manifest)).toThrow('snapshot changed');
        expect(readEvidenceStore(store)).toEqual(next);
        expect(existsSync(lock)).toBe(false);
    });

    it('surfaces filesystem errors while acquiring a writer lock', () => {
        vi.mocked(writeFileSync).mockImplementationOnce(() => { throw new Error('disk write denied'); });
        expect(() => publishEvidenceStore(store, null, {})).toThrow('disk write denied');
        expect(readEvidenceStore(store)).toBeNull();
    });

    it('keeps the previous complete pointer across interruption and supports verified rollback', async () => {
        const first = seed();
        const change = {...manifest, revision: 2};
        const {renameSync: original} = await vi.importActual<typeof import('node:fs')>('node:fs');
        vi.mocked(renameSync).mockImplementationOnce(original).mockImplementationOnce(() => { throw new Error('interrupted'); });
        expect(() => publishEvidenceStore(store, first.id, change)).toThrow('interrupted');
        expect(readEvidenceStore(store)).toEqual(first);
        expect(readdirSync(store).sort()).toEqual(['current.json', 'images', 'manifests']);
        const second = publishEvidenceStore(store, first.id, change);
        const previous = readEvidenceStore<typeof manifest>(store, first.id)!;
        expect(publishEvidenceStore(store, second.id, previous.manifest)).toEqual(first);
        expect(readEvidenceStore(store, second.id)).toEqual(second);
    });

    it('stages complete immutable pins without relying on or modifying any live pointer', () => {
        const first = seed();
        writeFileSync(resolve(store, 'current.json'), 'broken source pointer');
        const moved = copyEvidenceSnapshot<typeof manifest>(store, destination, first.id);
        expect(moved).toEqual(first);
        expect(readEvidenceStore(destination)).toBeNull();
        expect(readEvidenceStore(destination, first.id)).toEqual(first);
        const newer = publishEvidenceStore(destination, null, {samples: []});
        expect(copyEvidenceSnapshot(store, destination, first.id)).toEqual(first);
        expect(readEvidenceStore(destination)).toEqual(newer);
        writeFileSync(evidenceImagePath(store, expected.sha256), 'damaged source');
        expect(() => copyEvidenceSnapshot(store, destination, first.id)).toThrow('image integrity');
        expect(readEvidenceStore(destination)).toEqual(newer);
        expect(publishEvidenceStore(destination, newer.id, moved.manifest)).toEqual(first);
        expect(readFileSync(evidenceImagePath(destination, expected.sha256), 'utf8')).toBe('pixels');
    });

    it('fails closed on missing, stale or corrupted manifests and malformed pointers', () => {
        expect(() => readEvidenceStore(store, expected.sha256)).toThrow('ENOENT');
        const first = seed();
        writeFileSync(manifestFile(store, first.id), '{}');
        expect(() => readEvidenceStore(store)).toThrow('manifest integrity');
        expect(() => publishEvidenceStore(store, first.id, manifest)).toThrow('object integrity');
        writeFileSync(resolve(store, 'current.json'), '{"schema_version":2}');
        expect(() => readEvidenceStore(store)).toThrow('Unsupported');
        writeFileSync(resolve(store, 'current.json'), '{"schema_version":1,"id":"../secret"}');
        expect(() => readEvidenceStore(store)).toThrow('Invalid');
        expect(() => copyEvidenceSnapshot(store, destination, '../secret')).toThrow('Invalid');
        expect(() => evidenceImagePath(store, 'f'.repeat(63))).toThrow('Invalid');
    });

    it('rejects invalid manifest entries, paths and noncanonical pinned bytes', () => {
        const empty = publishEvidenceStore(store, null, {wrong: true});
        expect(() => copyEvidenceSnapshot(store, destination, empty.id)).toThrow('Missing shared evidence samples');
        const whitespace = JSON.stringify({samples: []}, null, 2);
        const id = digestContent(whitespace).sha256;
        writeFileSync(manifestFile(store, id), whitespace);
        expect(() => copyEvidenceSnapshot(store, destination, id)).toThrow('Noncanonical');
        for (const image of [null, {bytes: -1}, {bytes: 2.5}, {bytes: 4, sha256: '../outside'}]) {
            expect(() => publishEvidenceStore(store, empty.id, {samples: [{image}]})).toThrow('Invalid');
        }
        expect(readEvidenceStore(store)).toEqual(empty);
    });

    it('rejects missing or mutated pixels on adoption, reuse and publication', () => {
        expect(() => publishEvidenceStore(store, null, manifest)).toThrow('ENOENT');
        expect(readEvidenceStore(store)).toBeNull();
        expect(() => putEvidenceImage(store, source, {...expected, bytes: 42})).toThrow('image integrity');
        const first = seed();
        const path = evidenceImagePath(store, expected.sha256);
        writeFileSync(path, 'forged');
        expect(() => putEvidenceImage(store, source)).toThrow('object integrity');
        expect(() => publishEvidenceStore(store, first.id, {...manifest, revision: 2})).toThrow('image integrity');
        expect(readEvidenceStore(store)?.id).toBe(first.id);
    });

    it('rechecks conflicting concurrent object writes and cleans up interrupted stages', () => {
        vi.mocked(renameSync).mockImplementationOnce((stage, final) => {
            writeFileSync(final, readFileSync(stage));
            throw Object.assign(new Error('concurrent writer'), {code: 'EEXIST'});
        });
        expect(putEvidenceImage(store, source)).toEqual(expected);
        vi.mocked(renameSync).mockImplementationOnce(() => { throw new Error('out of space'); });
        expect(() => publishEvidenceStore(store, null, manifest)).toThrow('out of space');
        expect(readdirSync(resolve(store, 'manifests'))).toEqual([]);
        expect(readEvidenceStore(store)).toBeNull();
    });

    it('does not follow a linked store root, subdirectory or file', () => {
        // Simulate junctions on Windows machines where test users cannot create links.
        const link = {isDirectory: () => false, isFile: () => false} as ReturnType<typeof lstatSync>;
        for (const component of [store, resolve(store, 'images'), evidenceImagePath(store, expected.sha256)]) {
            vi.mocked(lstatSync).mockImplementation(path => path === component ? link : undefined);
            expect(() => evidenceImagePath(store, expected.sha256)).toThrow(/links are forbidden/);
        }
    });
});
