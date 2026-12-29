import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {digestContent} from './content-identity.ts';
import type {MetadataRow} from './dataset-merge.ts';
import {type DatasetSnapshot, emptyDatasetSnapshot} from './dataset-store.ts';
import {inspectEvidenceImages} from './evidence-inspection.ts';
import type {SampleSplit} from './generation.ts';

let fixture: string;
beforeEach(() => {
    const root = fileURLToPath(new URL('../../temp/shared-evidence/', import.meta.url));
    mkdirSync(root, {recursive: true});
    fixture = mkdtempSync(resolve(root, 'images-'));
});
afterEach(() => rmSync(fixture, {recursive: true, force: true}));

function snapshot(spec: string, files: Record<string, string>): DatasetSnapshot {
    const imagePath = (split: SampleSplit, key: string) => resolve(fixture, `${spec}-${split}-${key}`);
    for (const [name, content] of Object.entries(files)) writeFileSync(resolve(fixture, `${spec}-${name}`), content);
    return {
        ...emptyDatasetSnapshot(fixture),
        imagePath,
        imageIdentity: (split, key) => digestContent(files[`${split}-${key}`])
    };
}

function sample(spec: string, split: SampleSplit, mode: string, fingerprint: string) {
    const row: MetadataRow = {
        file_name: `${mode}.png`, sample_key: mode, spec, target_id: 'target',
        generator: 'generator', view: 'view', instance: 0, mode, labels: ['Addition'],
        content_fingerprint: fingerprint, task_fingerprint: fingerprint
    };
    return {row, split};
}

describe('shared evidence image inspection', () => {
    it('checks both modes against their owners and finds solution-only leaks even when the PNGs differ', () => {
        const snapshots = new Map([
            ['a', snapshot('a', {'train-question': '1', 'train-solution': '2'})],
            ['b', snapshot('b', {'val-question': '3', 'val-solution': '4'})]
        ]);
        const samples = [
            sample('a', 'train', 'question', 'first'), sample('a', 'train', 'solution', 'shared'),
            sample('b', 'val', 'question', 'second'), sample('b', 'val', 'solution', 'shared')
        ];
        const report = inspectEvidenceImages(samples, snapshots);
        expect(report).toMatchObject({
            checked: 4, bytesRead: 4, byteIssueCount: 0, byteWarningCount: 0, redundancyCount: 0,
            crossSplitLeakCount: 1, crossSplitLeaks: [{
                sampleKey: 'b:solution', mode: 'solution', fingerprint: 'shared',
                trainExercises: ['a:target#generator#view#0']
            }]
        });
        expect(samples[0].row.target_id).toBe('target');
        expect(JSON.parse(JSON.stringify(report))).toEqual(report);
    });

    it('separates same-split warnings and redundant tasks from byte conflicts across splits', () => {
        const snapshots = new Map([
            ['a', snapshot('a', {'train-question': 'same', 'train-solution': 'collision'})],
            ['b', snapshot('b', {'train-question': 'same', 'val-question': 'collision'})]
        ]);
        const report = inspectEvidenceImages([
            sample('a', 'train', 'question', 'repeated'), sample('b', 'train', 'question', 'repeated'),
            sample('a', 'train', 'solution', 'first'), sample('b', 'val', 'question', 'second')
        ], snapshots);
        expect(report).toMatchObject({
            duplicateGroups: 2, byteIssueCount: 1, byteWarningCount: 1, crossSplitLeakCount: 0,
            redundancyCount: 1, redundancies: [{split: 'train', fingerprint: 'repeated'}]
        });
        expect(report.byteIssues[0]).toContain('conflicting question/solution flags, train/validation leakage');
        expect(report.byteIssues[0]).toContain('b/validation/question.png');
        expect(report.byteWarnings[0]).toContain('redundant copies');
    });

    it('reports absent owners and checks the remaining selected files against their stored digests', () => {
        const source = snapshot('a', {'train-question': 'original', 'train-solution': 'unused'});
        writeFileSync(source.imagePath('train', 'question'), 'changed');
        const report = inspectEvidenceImages([
            sample('a', 'train', 'question', 'first'), sample('b', 'val', 'solution', 'second')
        ], new Map([['a', source]]));
        expect(report.checked).toBe(1);
        expect(report.byteIssues).toEqual([
            'b/validation/solution.png: Missing source snapshot.',
            'Image integrity mismatch for a/train/question.png.'
        ]);
    });

    it('keeps reference errors visible when no image can be read', () => {
        const source = snapshot('a', {});
        source.imagePath = () => { throw 'unavailable'; };
        const report = inspectEvidenceImages([sample('a', 'val', 'solution', 'only')], new Map([['a', source]]));
        expect(report.checked).toBe(0);
        expect(report.byteIssues).toEqual(['a/validation/solution.png: unavailable', 'No dataset images found to audit.']);
    });
});
