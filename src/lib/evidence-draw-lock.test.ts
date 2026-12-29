import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';
import {digestIdentity} from './content-identity.ts';
import {assertLockedManifest, createDrawLock, drawLockPath, readDrawLock, serializeDrawLock} from './evidence-draw-lock.ts';
import type {EvidenceManifest} from './evidence-manifest.ts';
import {CANONICAL_RENDERER_ID} from './render-environment.ts';

const question = 'a#g#v#train#question#inst:0';
function fixture() {
    return {
        schema: 1, renderer: CANONICAL_RENDERER_ID, specs: ['s'], sources: {}, historical: [],
        paths: ['a', 'b'].map(targetId => ({
            spec: 's', targetId, key: JSON.stringify([targetId, 'g', 'v']), renderHash: 'r',
            isolated: false, validationAttempted: true, bindings: [], consumers: []
        })),
        samples: ['question', 'solution'].map(mode => ({
            row: {mode, target_id: 'a', spec: 's', generator: 'g', view: 'v', instance: 0, attempt: 9,
                sample_key: question.replace('question', mode), generation_replay: {sampleKey: question},
                target_associations: mode === 'question' ? [{spec: 's', target_id: 'b'}] : undefined},
            image: {sha256: '0'.repeat(64), bytes: 42}, split: 'train', qaKey: 'review'
        }))
    } as unknown as EvidenceManifest;
}

describe('release draw lock', () => {
    it('retains the independent slot for a fallback solution and the question-only link', () => {
        const manifest = fixture();
        const lock = createDrawLock(manifest);
        expect(lock.draws).toMatchObject([
            {job: 0, mode: 'question', attempt: 9, fromQuestion: false, associations: [1]},
            {job: 0, mode: 'solution', attempt: 9, fromQuestion: true, associations: []}
        ]);
        expect(lock.paths[1].validationAttempted).toBe(true);
        expect(serializeDrawLock(lock)).not.toContain('qaKey');
        expect(JSON.parse(serializeDrawLock(lock))).toEqual(lock);
        const pin = digestIdentity(manifest);
        assertLockedManifest(manifest, pin);
        manifest.samples.reverse();
        expect(() => assertLockedManifest(manifest, pin)).toThrow('differs');
    });

    it('rejects unknown owners, unresolved draws and unsupported slots', () => {
        for (const [field, value] of [['target_id', 'unknown'], ['mode', 'invalid'], ['instance', 1],
            ['generation_replay', null], ['attempt', 0], ['attempt', undefined], ['attempt', 1.5]] as const) {
            const manifest = fixture();
            Object.assign(manifest.samples[0].row, {[field]: value});
            expect(() => createDrawLock(manifest)).toThrow();
        }
    });

    it('requires a supported format, renderer and canonical committed pin', () => {
        const scratch = fileURLToPath(new URL('../../temp/iqb-phase-4c/lock-test/', import.meta.url));
        mkdirSync(scratch, {recursive: true});
        const root = mkdtempSync(resolve(scratch, 'lock-'));
        try {
            expect(readDrawLock(root)).toBeNull();
            mkdirSync(resolve(root, 'data/release'), {recursive: true});
            const pinPath = resolve(root, 'data/release/shared-evidence.sha256');
            const pin = digestIdentity(fixture());
            const lock = createDrawLock(fixture());
            writeFileSync(drawLockPath(root), serializeDrawLock(lock));
            expect(() => readDrawLock(root)).toThrow('ENOENT');
            writeFileSync(pinPath, 'undefined');
            expect(() => readDrawLock(root)).toThrow('Unsupported');
            writeFileSync(pinPath, pin + '\n');
            expect(readDrawLock(root)).toEqual({lock, pin});
            for (const change of [{schema: 2}, {renderer: 'other'}]) {
                writeFileSync(drawLockPath(root), JSON.stringify({...lock, ...change}));
                expect(() => readDrawLock(root)).toThrow('Unsupported');
            }
        } finally {
            rmSync(root, {recursive: true, force: true});
        }
    });
});
