import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {type ContentDigest, digestIdentity} from './content-identity.ts';
import type {LockedDraw} from './evidence-draws.ts';
import type {EvidencePin} from './evidence-graph.ts';
import {checkManifest, type EvidenceManifest} from './evidence-manifest.ts';
import {parseSampleKey} from './generation.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

/** Only allocation decisions and expected digests. Plans, labels, QA keys and bindings are rebuilt. */
export interface DrawLock {
    schema: 1;
    renderer: string;
    specs: string[];
    sources: EvidenceManifest['sources'];
    paths: EvidencePin[];
    draws: Array<LockedDraw & {image: ContentDigest}>;
    historical: EvidenceManifest['historical'];
}

export const drawLockPath = (root: string) => resolve(root, 'data/release/draw-lock.json');

export function readDrawLock(root: string) {
    const path = drawLockPath(root);
    if (!existsSync(path)) return null;
    const lock: DrawLock = JSON.parse(readFileSync(path, 'utf8'));
    const pin = readFileSync(resolve(root, 'data/release/shared-evidence.sha256'), 'utf8').trim();
    if (lock.schema !== 1 || lock.renderer !== CANONICAL_RENDERER_ID || !/^[a-f0-9]{64}$/.test(pin)) {
        throw new Error('Unsupported draw lock, renderer or release pin.');
    }
    return {lock, pin};
}

const owner = (spec: string, id: string, generator: string, view: string) =>
    JSON.stringify([spec, id, generator, view]);

/** Record order as well as retries. One historical question can represent several target IDs. */
export function createDrawLock(manifest: EvidenceManifest): DrawLock {
    checkManifest(manifest);
    const paths = manifest.paths.map(({key, spec, targetId, isolated, renderHash, validationAttempted}) =>
        ({key, spec, targetId, isolated, renderHash, validationAttempted}));
    const indices = new Map(paths.map(({key, spec, targetId}, index) => {
        const [, generator, view] = JSON.parse(key);
        return [owner(spec, targetId, generator, view), index];
    }));
    const draws: DrawLock['draws'] = manifest.samples.map(({row, split, image}) => {
        const indexOf = (spec: string, id: string) => {
            const index = indices.get(owner(spec, id, row.generator, row.view));
            if (index === undefined) throw new Error('Unresolved physical owner for ' + row.sample_key);
            return index;
        };
        const replay = row.generation_replay;
        if (!replay || (row.mode !== 'question' && row.mode !== 'solution')) throw new Error('Invalid draw for ' + row.sample_key);
        const origin = parseSampleKey(replay.sampleKey);
        if (row.instance !== 0 || typeof row.attempt !== 'number' || !Number.isSafeInteger(row.attempt) || row.attempt < 1) {
            throw new Error('Unsupported draw slot for ' + row.sample_key);
        }
        return {job: indexOf(row.spec, row.target_id), split, mode: row.mode, attempt: row.attempt,
            fromQuestion: row.mode === 'solution' && origin.mode === 'question',
            associations: (row.target_associations ?? []).map(link => indexOf(link.spec, link.target_id)), image};
    });
    return {schema: 1, renderer: manifest.renderer, specs: manifest.specs, sources: manifest.sources,
        paths, draws, historical: manifest.historical};
}

/** Line-oriented arrays keep a changed draw reviewable without committing generated rendering payloads. */
export function serializeDrawLock(lock: DrawLock): string {
    return '{\n' + Object.entries(lock).map(([field, value]) => {
        const json = Array.isArray(value) && value.length
            ? '[\n    ' + value.map(item => JSON.stringify(item)).join(',\n    ') + '\n  ]'
            : JSON.stringify(value);
        return '  ' + JSON.stringify(field) + ': ' + json;
    }).join(',\n') + '\n}\n';
}

export function assertLockedManifest(manifest: EvidenceManifest, expected: string) {
    const actual = digestIdentity(manifest);
    if (actual !== expected) throw new Error('Regenerated evidence differs from release pin: ' + actual + ' vs ' + expected);
}
