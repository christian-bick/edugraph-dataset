import {mkdirSync, mkdtempSync, readdirSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {activateEvidence} from './evidence-recovery.ts';
import {auditEvidence} from './evidence-pool.ts';
import {publishEvidenceStore, readEvidenceId} from './evidence-store.ts';

vi.mock('./evidence-pool.ts', () => ({auditEvidence: vi.fn()}));

const scratch = fileURLToPath(new URL('../../temp/evidence-recovery/', import.meta.url));
let project: string;
let root: string;
let archive: string;

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    project = mkdtempSync(resolve(scratch, 'recovery-'));
    root = resolve(project, 'pool');
    archive = resolve(project, 'archive');
});
afterEach(() => {
    vi.resetAllMocks();
    rmSync(project, {recursive: true, force: true});
});

const stages = () => readdirSync(root).filter(name => name.startsWith('render-') || name === 'writer.lock');

describe('verified snapshot recovery', () => {
    it('surfaces recovery instructions for a broken archive without advancing the pointer', async () => {
        await expect(activateEvidence(project, root, 'a'.repeat(64), archive)).rejects.toThrow(/ENOENT.*--action=restore/);
        expect(auditEvidence).not.toHaveBeenCalled();
        expect(readEvidenceId(root)).toBeNull();
        expect(stages()).toEqual([]);
    });

    it('protects the candidate through audit, then activates it only on a successful restore or rollback', async () => {
        const {id, manifest} = publishEvidenceStore(archive, null, {samples: []});
        const installed = await activateEvidence(project, root, id, archive);
        expect(installed).toEqual({id, manifest});
        expect(auditEvidence).toHaveBeenCalledWith(project, manifest, {}, root);
        expect(stages()).toEqual([]);

        const newer = publishEvidenceStore(root, id, {samples: [], sources: {ccss: 'new'}});
        vi.mocked(auditEvidence).mockImplementationOnce(async () => {
            expect(stages()).toHaveLength(1);
            throw new Error('mismatch');
        });
        await expect(activateEvidence(project, root, id)).rejects.toThrow('mismatch');
        expect(readEvidenceId(root)).toBe(newer.id);
        expect(stages()).toEqual([]);
        expect(await activateEvidence(project, root, id)).toEqual(installed);
        expect(readEvidenceId(root)).toBe(id);
        expect(stages()).toEqual([]);
    });

    it('does not replace a concurrent publication that finished during recovery', async () => {
        const {id} = publishEvidenceStore(archive, null, {samples: []});
        let concurrent: string;
        vi.mocked(auditEvidence).mockImplementationOnce(async () => {
            concurrent = publishEvidenceStore(root, null, {samples: [], sources: {ccss: 'concurrent'}}).id;
        });
        await expect(activateEvidence(project, root, id, archive)).rejects.toThrow('snapshot changed');
        expect(readEvidenceId(root)).toBe(concurrent!);
        expect(stages()).toEqual([]);
    });
});
