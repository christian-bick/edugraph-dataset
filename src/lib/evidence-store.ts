import {randomUUID} from 'node:crypto';
import {lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {type ContentDigest, digestContent, digestFile} from './content-identity.ts';

export interface EvidenceSnapshot<T> {
    id: string;
    manifest: T;
}

function digestKey(value: unknown): string {
    if (typeof value !== 'string' || !/^[a-f0-9]{64}$/.test(value)) {
        throw new Error('Invalid shared evidence SHA-256 digest.');
    }
    return value;
}

/** No store entry may redirect a reader or writer outside the selected root. */
function present(path: string, directory = false): boolean {
    const stat = lstatSync(path, {throwIfNoEntry: false});
    if (!stat) return false;
    if (directory ? !stat.isDirectory() : !stat.isFile()) {
        throw new Error(`Invalid shared evidence path (links are forbidden): ${path}`);
    }
    return true;
}

function storeFile(root: string, name: string, bucket?: 'images' | 'manifests'): string {
    present(resolve(root), true);
    const folder = bucket ? resolve(root, bucket) : resolve(root);
    if (bucket) present(folder, true);
    const path = resolve(folder, name);
    present(path);
    return path;
}

export function evidenceImagePath(root: string, sha256: string): string {
    return storeFile(root, `${digestKey(sha256)}.png`, 'images');
}

const manifestPath = (root: string, id: string) => storeFile(root, `${digestKey(id)}.json`, 'manifests');

/** Local preview readers need only the small pointer, never the full operational manifest. */
export function readEvidenceId(root: string): string | null {
    const path = storeFile(root, 'current.json');
    if (!present(path)) return null;
    const pointer = JSON.parse(readFileSync(path, 'utf8'));
    if (pointer?.schema_version !== 1) throw new Error(`Unsupported shared evidence pointer: ${path}`);
    return digestKey(pointer.id);
}

/** Once a manifest exists, ordinary commands must never fall back to independent generation. */
export function activeEvidenceId(root: string, expected?: string): string | null {
    const id = readEvidenceId(root);
    if (!id && present(resolve(root, 'manifests'), true)) {
        throw new Error('Missing shared evidence pointer. Restore the verified artifact with --action=restore and --pin.');
    }
    if (expected !== undefined && expected !== (id ?? 'legacy')) {
        throw new Error('Shared evidence snapshot changed since host planning. Retry generation.');
    }
    return id;
}

/** Pinned reads intentionally ignore the live pointer, including during recovery. */
export function readEvidenceStore<T>(root: string, id?: string): EvidenceSnapshot<T> | null {
    const key = id === undefined ? readEvidenceId(root) : digestKey(id);
    if (key === null) return null;
    const bytes = readFileSync(manifestPath(root, key));
    if (digestContent(bytes).sha256 !== key) throw new Error(`Shared evidence manifest integrity mismatch: ${key}`);
    return {id: key, manifest: JSON.parse(bytes.toString('utf8'))};
}

/** Publish a complete sibling atomically. Concurrent writers at the same digest have identical bytes. */
function putImmutable(path: string, bytes: Buffer): void {
    if (!present(path)) {
        mkdirSync(dirname(path), {recursive: true});
        const stage = resolve(dirname(path), `.${randomUUID()}.tmp`);
        try {
            writeFileSync(stage, bytes, {flag: 'wx', flush: true});
            try {
                renameSync(stage, path);
                return;
            } catch (error) {
                if (!present(path)) throw error;
            }
        } finally {
            rmSync(stage, {force: true});
        }
    }
    if (!present(path) || !bytes.equals(readFileSync(path))) {
        throw new Error(`Shared evidence object integrity mismatch: ${path}`);
    }
}

function verifyImage(path: string, digest: ContentDigest, expected: ContentDigest): void {
    if (digest.sha256 !== expected.sha256 || digest.bytes !== expected.bytes) {
        throw new Error(`Shared evidence image integrity mismatch: ${path}`);
    }
}

/** Copy source bytes so original dataset pruning or mutation cannot affect the pool. */
export function putEvidenceImage(root: string, imagePath: string, expected?: ContentDigest): ContentDigest {
    present(imagePath);
    const bytes = readFileSync(imagePath);
    const digest = digestContent(bytes);
    if (expected !== undefined) verifyImage(imagePath, digest, expected);
    putImmutable(evidenceImagePath(root, digest.sha256), bytes);
    return digest;
}

function imageReferences(manifest: unknown): ContentDigest[] {
    const samples = (manifest as {samples?: Array<{image: ContentDigest}>})?.samples;
    if (!Array.isArray(samples)) throw new Error('Missing shared evidence samples.');
    return samples.map(sample => {
        const image = sample?.image;
        if (!image || !Number.isSafeInteger(image.bytes) || image.bytes < 0) {
            throw new Error('Invalid shared evidence image reference.');
        }
        digestKey(image.sha256);
        return image;
    });
}

// Generation plan hashes depend on the canonical field order supplied by their producer.
const serialize = (manifest: unknown): Buffer => Buffer.from(JSON.stringify(manifest));

/** Compare and swap the single live reference. Rollback republishes a verified historical manifest. */
export function publishEvidenceStore<T>(root: string, previousId: string | null, manifest: T): EvidenceSnapshot<T> {
    const bytes = serialize(manifest);
    const id = digestContent(bytes).sha256;
    const lock = storeFile(root, 'writer.lock');
    const pointer = storeFile(root, 'current.json');
    const stage = resolve(root, `.${randomUUID()}.tmp`);
    mkdirSync(root, {recursive: true});
    try {
        writeFileSync(lock, String(process.pid), {flag: 'wx'});
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        throw new Error(`Another shared evidence writer holds ${lock}.`);
    }
    try {
        if (readEvidenceId(root) !== previousId) throw new Error('Shared evidence snapshot changed. Replan before publishing.');
        if (manifest && typeof manifest === 'object' && 'samples' in manifest) {
            for (const image of imageReferences(manifest)) {
                const path = evidenceImagePath(root, image.sha256);
                verifyImage(path, digestFile(path), image);
            }
        }
        putImmutable(manifestPath(root, id), bytes);
        if (id !== previousId) {
            writeFileSync(stage, JSON.stringify({schema_version: 1, id}), {flag: 'wx', flush: true});
            renameSync(stage, pointer);
        }
        return {id, manifest};
    } finally {
        rmSync(stage, {force: true});
        rmSync(lock, {force: true});
    }
}

/** Stage a pinned artifact for business-level audit. Activation is always a separate publish. */
export function copyEvidenceSnapshot<T extends {samples: Array<{image: ContentDigest}>}>(
    source: string, destination: string, id: string
): EvidenceSnapshot<T> {
    const snapshot = readEvidenceStore<T>(source, digestKey(id))!;
    const bytes = serialize(snapshot.manifest);
    if (digestContent(bytes).sha256 !== id) throw new Error(`Noncanonical shared evidence manifest: ${id}`);
    for (const image of imageReferences(snapshot.manifest)) {
        putEvidenceImage(destination, evidenceImagePath(source, image.sha256), image);
    }
    putImmutable(manifestPath(destination, id), bytes);
    return snapshot;
}
