import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {Area} from 'edugraph-ts/generated';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import type {AssetIndex} from './asset-index-reader.ts';
import {digestFile} from './content-identity.ts';
import {toPublishedMetadataRow} from './dataset-merge.ts';
import type {EvidenceManifest, PoolSample} from './evidence-manifest.ts';
import {LABEL_LENS_FILE, LENS_SUPERVISION_FILE, type LabelLensRelease, serializeLabelLensRelease} from './label-lens-release.ts';
import {labelLensRegistry} from './label-lenses.ts';
import {supervisionPolicyHash} from './lens-supervision.ts';
import {auditReleaseSupervision, supervisionBinding, writeReleaseSupervision} from './lens-supervision-release.ts';
import {releaseReplay} from './release-supervision-fixtures.ts';

const scratch = resolve(import.meta.dirname, '../../temp/lens-supervision/sidecar');
const pin = 'b'.repeat(64);
const dataset = {repository: 'owner/exercises', revision: 'v1.0.0-01'};
const catalog: LabelLensRelease = {
    schema_version: 2, dataset, source: {sha: 'c'.repeat(40)},
    supervision: {filename: 'lens-supervision.json', schema_version: 1},
    ontology: {package: 'edugraph-ts', version: 'v1.0.0', dependency: 'locked', resolved: 'locked', integrity: 'test'},
    catalog: labelLensRegistry.snapshot, lens_policy_hash: labelLensRegistry.policyHash
};
const generator = 'arithmetic-ops-pairs';
const view = 'operations-boxes';
const file_name = generator + '/image.png';
const index: AssetIndex = {
    schema_version: 1, dataset, generated_at: 'today',
    label_sets: ['Addition', 'Arithmetic'].map(label => ({
        requested_labels: [label],
        samples: [
            {split: 'train', file_name, mode: 'question', generator, view},
            {split: 'validation', file_name, mode: 'solution', generator, view}
        ]
    }))
};
function sample(split: 'train' | 'val', target_id = 'owner'): PoolSample {
    const area = split === 'train' ? Area.Addition : Area.Division;
    const mode = split === 'train' ? 'question' : 'solution';
    const labels = ['ArabicNumerals', 'Base10', 'IntegerNumbers', 'NumbersWithoutNegatives', 'NumbersWithoutZero',
        'TwoOperands', 'SingleDigitSmallestOperand', 'ProcedureExecution', ...(split === 'train'
            ? ['Addition', 'NumbersSmaller10', 'SingleDigitLargestOperand']
            : ['Division', 'NumbersSmaller20', 'TwoDigitLargestOperand', 'IntegerDividend', 'IntegerDivisor',
                'TwoDigitDividend', 'SingleDigitDivisor'])].sort();
    return {
        split, qaKey: split, image: {sha256: pin, bytes: 42},
        row: {spec: 'private', target_id, file_name, generator, view, mode, instance: 0,
            content_fingerprint: split, task_fingerprint: split, labels,
            ...releaseReplay(target_id, generator, view, area, split)}
    };
}
function pool(): EvidenceManifest {
    const path = (spec: string, indices: number[]) => ({
        key: spec, spec, targetId: 'representative', renderHash: 'draw', validationAttempted: true,
        isolated: spec === 'private', consumers: [{spec, dimension: 'content', ids: ['representative'], plan: 'plan'}],
        bindings: indices.map(index => ({index, selections: []}))
    });
    return {
        schema: 1, renderer: 'renderer', specs: ['ccss', 'kmk', 'private'], sources: {}, historical: [],
        samples: [sample('val'), sample('train'), sample('train', 'isolated')],
        paths: [path('ccss', [0, 1]), path('kmk', [1]), path('private', [2])]
    };
}
const audit = () => auditReleaseSupervision(pool(), ['ccss', 'kmk']);
let root: string;
const path = (name: string) => resolve(root, 'out/dataset', name);
const metadata = (split: string) => path(split + '/metadata.jsonl');
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const privateAudit = () => resolve(root, 'temp/release-assets/lens-supervision-audit.json');
const binding = () => supervisionBinding(path(LABEL_LENS_FILE), path(LENS_SUPERVISION_FILE), index);
const publish = (rows = audit()) => writeReleaseSupervision(root, catalog, pin, rows);
beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'case-'));
    mkdirSync(resolve(root, 'temp/release-assets'), {recursive: true});
    for (const split of ['train', 'validation']) {
        mkdirSync(path(split), {recursive: true});
        const row = sample(split === 'train' ? 'train' : 'val').row;
        writeFileSync(metadata(split), JSON.stringify(toPublishedMetadataRow(row)) + '\n');
    }
    writeFileSync(path(LABEL_LENS_FILE), serializeLabelLensRelease(catalog));
});
afterEach(() => rmSync(root, {recursive: true, force: true}));

describe('physical supervision audit and release', () => {
    it('scores the two issue 31 predictions from public files alone', () => {
        publish();
        const {catalog: {lenses}} = read(path(LABEL_LENS_FILE)) as typeof catalog;
        const {rows} = read(path(LENS_SUPERVISION_FILE));
        const mismatches = (split: string, change: (gold: string[]) => string[]) => {
            const {file_name, labels} = read(metadata(split));
            const row = rows.find((item: {split: string; file_name: string}) =>
                item.split === split && item.file_name === file_name);
            const prediction = new Set(change(labels));
            const gold = new Set(labels);
            return lenses.filter(lens => row.active_lens_ids.includes(lens.id)
                && lens.members.some(member => {
                    const name = member.split('/').pop()!;
                    return gold.has(name) !== prediction.has(name);
                })).map(lens => lens.id);
        };
        expect(mismatches('train', gold => [...gold, 'SingleDigitDivisor'])).toEqual(['divisorDigits']);
        expect(mismatches('validation', gold => gold)).toEqual([]);
        expect(mismatches('validation', gold => gold.filter(label => label !== 'IntegerDividend')))
            .toEqual(['dividendType']);
        expect(mismatches('validation', gold => [...gold, 'TwoDigitDivisor'])).toEqual(['divisorDigits']);
    });

    it('selects each shared owner once, excludes isolated rows and emits repeatable bytes for both modes', () => {
        const gold = digestFile(metadata('train'));
        const files = publish();
        const first = readFileSync(path(LENS_SUPERVISION_FILE));
        const mask = JSON.parse(first.toString());
        const ids = catalog.catalog.lenses.map(lens => lens.id);
        expect(ids).toHaveLength(14);
        expect(mask).toEqual({schema_version: 1, dataset, source: catalog.source, ontology: catalog.ontology,
            evidence_sha256: pin, catalog_sha256: digestFile(path(LABEL_LENS_FILE)).sha256,
            supervision_policy_hash: supervisionPolicyHash, rows: [
                {split: 'train', file_name, active_lens_ids: ids},
                {split: 'validation', file_name, active_lens_ids: ids}
            ]});
        expect(binding()).toEqual({schemaVersion: 1, filename: LENS_SUPERVISION_FILE,
            sha256: digestFile(path(LENS_SUPERVISION_FILE)).sha256, policyHash: supervisionPolicyHash, evidenceSha256: pin,
            catalog: {filename: LABEL_LENS_FILE, sha256: mask.catalog_sha256}});
        expect(supervisionBinding(path(LABEL_LENS_FILE), path(LENS_SUPERVISION_FILE))).toEqual(binding());
        const privateBytes = readFileSync(privateAudit());
        expect(read(privateAudit()).rows).toEqual(audit());
        const [addition, division] = audit();
        expect(addition.assessment.decisions).toContainEqual({
            id: 'divisorDigits', state: 'inapplicable', ruleIds: ['LD-NO-DIVISION-01']
        });
        expect(division.assessment.decisions).toContainEqual(expect.objectContaining({id: 'divisorDigits', state: 'observed'}));
        expect(files.size).toBe(2);
        for (const [name, digest] of files) expect(digest).toEqual(digestFile(path(name)));
        rmSync(path(LENS_SUPERVISION_FILE));
        rmSync(privateAudit());
        expect(publish()).toEqual(files);
        expect(readFileSync(path(LENS_SUPERVISION_FILE))).toEqual(first);
        expect(readFileSync(privateAudit())).toEqual(privateBytes);
        expect(digestFile(metadata('train'))).toEqual(gold);
    });

    it('counts physical images, decisions, rules and advisory occurrences in the private audit only', () => {
        const manifest = pool();
        const extra = sample('train', 'additional');
        extra.row.file_name = generator + '/second.png';
        manifest.samples.push(extra);
        manifest.paths[0].bindings.push({index: 3, selections: []});
        writeFileSync(metadata('train'), JSON.stringify(toPublishedMetadataRow(extra.row)) + '\n', {flag: 'a'});
        const rows = auditReleaseSupervision(manifest, ['ccss', 'kmk']);
        // Isolate advisory aggregation from which facets happen to be report-only in this release.
        rows[0].assessment.advisories = ['LD-EXAMPLE-02/test', 'LD-EXAMPLE-01/test'];
        rows[1].assessment.advisories = ['LD-EXAMPLE-01/test'];
        publish(rows);
        const {counts} = read(privateAudit());
        expect(counts).toMatchObject({
            images: 3, by_split: {train: 2, validation: 1}, by_view: {[view]: 3}, by_mode: {question: 2, solution: 1},
            by_lens: {divisorDigits: 3}, by_rule_id: {'LD-NO-DIVISION-01': 8},
            failures: 0, advisories: {'LD-EXAMPLE-01/test': 2, 'LD-EXAMPLE-02/test': 1}
        });
        expect(counts.by_state.observed + counts.by_state.inapplicable).toBe(42);
        expect(counts.groups).toHaveLength(28);
        expect(counts.groups).toContainEqual({split: 'train', lens: 'divisorDigits', state: 'inapplicable',
            view, mode: 'question', images: 2, rule_ids: {'LD-NO-DIVISION-01': 2}});
        expect(Object.keys(counts.advisories)).toEqual(['LD-EXAMPLE-01/test', 'LD-EXAMPLE-02/test']);
        expect(readFileSync(path(LENS_SUPERVISION_FILE), 'utf8')).not.toContain('LD-EXAMPLE');
    });

    it('blocks invalid owner annotations independently of the alias name', () => {
        const manifest = pool();
        manifest.samples[0].row.labels = manifest.samples[0].row.labels!.filter(label => label !== 'IntegerDivisor');
        expect(() => auditReleaseSupervision(manifest, ['ccss'])).toThrow('LD-DIVISION-01/divisorType');
        const invalid = pool();
        delete invalid.samples[1].row.generation_replay;
        expect(() => auditReleaseSupervision(invalid, ['ccss'])).toThrow('generation plan/receipt');
    });

    it('rejects stale catalogs, duplicate public rows and missing supplied lenses', () => {
        const rows = audit();
        rows[0].assessment = {...rows[0].assessment, activeLensIds: ['divisorDigits']};
        expect(() => publish(rows)).toThrow('Suppressed gold');
        const data = readFileSync(metadata('train'), 'utf8');
        writeFileSync(metadata('train'), data + data);
        expect(() => publish()).toThrow('Duplicate public metadata');
        writeFileSync(path(LABEL_LENS_FILE), serializeLabelLensRelease(catalog) + ' ');
        expect(() => publish()).toThrow('audited source');
    });

    it('rejects unknown IDs, duplicate IDs and missing, duplicate or extra audited rows before staging', () => {
        const rows = audit();
        expect(() => publish(rows.slice(1))).toThrow('Missing supervision row');
        expect(() => publish(auditReleaseSupervision(pool(), ['ccss', 'private']))).toThrow('Invalid supervision row');
        expect(() => publish([...rows, rows[1]])).toThrow('Invalid supervision row');
        expect(() => publish([...rows, {...rows[1], file_name: 'pairs/other.png'}])).toThrow('Invalid supervision row');
        for (const activeLensIds of [['base', 'unknown'], ['base', 'base']]) {
            rows[0].assessment = {...rows[0].assessment, activeLensIds};
            expect(() => publish(rows)).toThrow('active lens IDs');
        }
    });

    it.each(['dataset', 'source', 'ontology', 'evidence_sha256', 'supervision_policy_hash', 'catalog_sha256',
        'schema_version', 'unknown'])('rejects altered provenance at %s', field => {
        publish();
        const file = path(LENS_SUPERVISION_FILE);
        writeFileSync(file, JSON.stringify({...read(file), [field]: 'altered'}));
        expect(binding).toThrow('provenance');
    });

    it('validates path and member order against the released index and its own catalog on restore', () => {
        publish();
        const file = path(LENS_SUPERVISION_FILE);
        const data = read(file);
        const [train, validation] = data.rows;
        for (const rows of [[validation, train], [train], [train, train], [train, {...validation, extra: true}],
            [train, {...validation, active_lens_ids: ['zero', 'base']}], [train, {...validation, active_lens_ids: ['bogus']}]]) {
            writeFileSync(file, JSON.stringify({...data, rows}));
            expect(binding).toThrow('supervision row');
        }
    });
});
