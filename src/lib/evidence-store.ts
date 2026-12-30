import {randomUUID} from 'node:crypto';
import {lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {type ContentDigest, digestContent, digestFile} from './content-identity.ts';

export interface EvidenceSnapshot<T> {
    readonly id: string;
    readonly manifest: T;
}

export const evidenceRoot = (projectRoot: string) => resolve(projectRoot, 'out', '.shared-evidence');
export const drawLockPath = (projectRoot: string) => resolve(projectRoot, 'data/release/draw-lock.json');
export const releasePinPath = (projectRoot: string) => resolve(projectRoot, 'data/release/shared-evidence.sha256');

/** Check the small committed input on the host without parsing the full draw list. */
export function readReleasePin(projectRoot: string): string {
    const pin = readFileSync(releasePinPath(projectRoot), 'utf8').trim();
    if (!/^[a-f0-9]{64}$/.test(pin) || !present(drawLockPath(projectRoot))) {
        throw new Error('Unsupported release inputs. Expected a release draw lock and a valid pin.');
    }
    return pin;
}

/** Keep the original error visible, including the path or digest that needs repair. */
export function evidenceRead<T>(read: () => T): T {
    try {
        return read();
    } catch (cause) {
        const detail = cause instanceof Error ? cause.message : String(cause);
        throw new Error(`${detail} Restore a verified snapshot into a clean store with `
            + 'npx vite-node -c vite.node.config.js src/scripts/shared-evidence.ts --action=restore --pin=<sha256> --artifact=<directory>. '
            + 'For a clean release checkout, use npm run generate:dataset -- --spec=ccss --from-lock.', {cause});
    }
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

/** Operational readers always need a live pin. Only initialization may use readEvidenceId directly. */
export function activeProjectPin(projectRoot: string): string {
    return evidenceRead(() => {
        const id = readEvidenceId(evidenceRoot(projectRoot));
        if (!id) throw new Error('Missing shared evidence pointer.');
        return id;
    });
}

// JSON trees have no cycles. Never freeze a caller's draft when it publishes a new generation.
function freezeSnapshot<T>(value: T): T {
    if (value !== null && typeof value === 'object') {
        for (const child of Object.values(value)) freezeSnapshot(child);
        Object.freeze(value);
    }
    return value;
}

/** Pinned reads intentionally ignore the live pointer, including during recovery. */
export function readEvidenceStore<T>(root: string, id?: string): EvidenceSnapshot<T> | null {
    const key = id === undefined ? readEvidenceId(root) : digestKey(id);
    if (key === null) return null;
    const bytes = readFileSync(manifestPath(root, key));
    if (digestContent(bytes).sha256 !== key) throw new Error(`Shared evidence manifest integrity mismatch: ${key}`);
    return freezeSnapshot({id: key, manifest: JSON.parse(bytes.toString('utf8'))});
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

/** Copy verified bytes into the pool without depending on the lifetime of the source file. */
export function putEvidenceImage(root: string, imagePath: string, expected?: ContentDigest): ContentDigest {
    present(imagePath);
    const bytes = readFileSync(imagePath);
    const digest = digestContent(bytes);
    if (expected !== undefined) verifyImage(imagePath, digest, expected);
    putImmutable(evidenceImagePath(root, digest.sha256), bytes);
    return digest;
}

export function imageReferences(manifest: unknown): ContentDigest[] {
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

export function assertEvidencePin(root: string, expected: string | null): void {
    if (evidenceRead(() => readEvidenceId(root)) !== expected) {
        throw new Error('Shared evidence snapshot changed. Replan before publishing.');
    }
}

/** Serialize short writer operations and exclusive offline maintenance. Render and audit outside the lock. */
export function withEvidenceWriter<T>(root: string, previousId: string | null, publish: () => T): T {
    const lock = storeFile(root, 'writer.lock');
    mkdirSync(root, {recursive: true});
    try {
        writeFileSync(lock, String(process.pid), {flag: 'wx'});
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
        throw new Error(`Another shared evidence writer holds ${lock}.`);
    }
    try {
        assertEvidencePin(root, previousId);
        return publish();
    } finally {
        rmSync(lock, {force: true});
    }
}

/** Register under the same lock as retention, then leave the stage visible until publication or abort.
 * A reused PNG can be older than the retention window before the new manifest refers to it. */
export async function withEvidenceStage<T>(
    root: string, previousId: string | null, operation: (stagingDir: string) => Promise<T>
): Promise<T> {
    const stage = withEvidenceWriter(root, previousId, () => mkdtempSync(resolve(root, 'render-')));
    try {
        return await operation(stage);
    } finally {
        rmSync(stage, {recursive: true, force: true});
    }
}

/** Compare and swap the single live reference. Rollback republishes a verified historical manifest. */
export function publishEvidenceStore<T>(root: string, previousId: string | null, manifest: T): EvidenceSnapshot<T> {
    const bytes = serialize(manifest);
    const id = digestContent(bytes).sha256;
    return withEvidenceWriter(root, previousId, () => {
        if (manifest && typeof manifest === 'object' && 'samples' in manifest) {
            for (const image of imageReferences(manifest)) {
                const path = evidenceImagePath(root, image.sha256);
                verifyImage(path, digestFile(path), image);
            }
        }
        putImmutable(manifestPath(root, id), bytes);
        if (id !== previousId) {
            const stage = resolve(root, `.${randomUUID()}.tmp`);
            try {
                writeFileSync(stage, JSON.stringify({schema_version: 1, id}), {flag: 'wx', flush: true});
                renameSync(stage, storeFile(root, 'current.json'));
            } finally {
                rmSync(stage, {force: true});
            }
        }
        return {id, manifest};
    });
}

/** Stage a pinned artifact for business-level audit. Activation is always a separate publish. */
export function copyEvidenceSnapshot<T extends {samples: Array<{image: ContentDigest}>}>(
    source: string, destination: string, pin: string | EvidenceSnapshot<T>
): EvidenceSnapshot<T> {
    const snapshot = typeof pin === 'string' ? readEvidenceStore<T>(source, digestKey(pin))! : pin;
    const id = digestKey(snapshot.id);
    const bytes = serialize(snapshot.manifest);
    if (digestContent(bytes).sha256 !== id) throw new Error(`Noncanonical shared evidence manifest: ${id}`);
    for (const image of imageReferences(snapshot.manifest)) {
        putEvidenceImage(destination, evidenceImagePath(source, image.sha256), image);
    }
    putImmutable(manifestPath(destination, id), bytes);
    return snapshot;
}
