import {readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import type {LensSupervisionBinding, LensSupervisionRow} from '../types/lens-supervision-release.ts';
import type {AssetIndex} from './asset-index-reader.ts';
import {digestContent, digestFile} from './content-identity.ts';
import type {PublishedMetadataRow} from './dataset-merge.ts';
import {type EvidenceManifest, selectPhysicalEvidence} from './evidence-manifest.ts';
import {
    LABEL_LENS_FILE, LENS_SUPERVISION_FILE, type LabelLensRelease, serializeLabelLensRelease
} from './label-lens-release.ts';
import {labelLensRegistry} from './label-lenses.ts';
import {assessLensSupervision, supervisionPolicyHash} from './lens-supervision.ts';

type SupervisionRelease = Pick<LabelLensRelease, 'dataset' | 'source' | 'ontology'> & {
    schema_version: 1;
    catalog_sha256: string;
    evidence_sha256: string;
    supervision_policy_hash: string;
    rows: LensSupervisionRow[];
};

const serialize = (value: unknown) => JSON.stringify(value, null, 2) + '\n';
const key = ({split, file_name}: Pick<LensSupervisionRow, 'split' | 'file_name'>) => split + '/' + file_name;
const sha256 = /^[a-f0-9]{64}$/;

/** Use the original owner row and replay receipt. Logical aliases can change the target ID. */
export function auditReleaseSupervision(manifest: EvidenceManifest, eligible: readonly string[]) {
    const {samples} = selectPhysicalEvidence(manifest, eligible);
    return samples.map(({split, row}) => {
        const {file_name, generator, view, mode} = row;
        const assessment = assessLensSupervision(row);
        if (assessment.failures.length) {
            throw new Error(`Invalid lens supervision at ${split}/${file_name}: ${assessment.failures.join('; ')}`);
        }
        return {split: split === 'train' ? 'train' as const : 'validation' as const,
            file_name, generator, view, mode, assessment};
    }).sort((a, b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}

type ReleaseAudit = ReturnType<typeof auditReleaseSupervision>;
type CountMap = Map<string, number>;
const increment = (counts: CountMap, name: string) => counts.set(name, (counts.get(name) ?? 0) + 1);
const sortedCounts = (counts: CountMap) =>
    Object.fromEntries([...counts.keys()].sort().map(name => [name, counts.get(name)!]));

/** Split, view and mode totals count images. A lens decision can cite several independent rules. */
function auditCounts(rows: ReleaseAudit) {
    const split: CountMap = new Map(), view: CountMap = new Map(), mode: CountMap = new Map();
    const lens: CountMap = new Map(), state: CountMap = new Map(), rules: CountMap = new Map();
    const advisories: CountMap = new Map();
    let failures = 0;
    const groups = new Map<string, {
        split: string; lens: string; state: string; view: string; mode: string; images: number; rule_ids: CountMap;
    }>();
    for (const row of rows) {
        increment(split, row.split);
        increment(view, row.view);
        increment(mode, row.mode);
        failures += row.assessment.failures.length;
        for (const advisory of row.assessment.advisories) increment(advisories, advisory);
        for (const decision of row.assessment.decisions) {
            increment(lens, decision.id);
            increment(state, decision.state);
            const dimensions = {split: row.split, lens: decision.id, state: decision.state, view: row.view, mode: row.mode};
            const key = JSON.stringify(dimensions);
            const group = groups.get(key) ?? {...dimensions, images: 0, rule_ids: new Map<string, number>()};
            group.images++;
            for (const id of decision.ruleIds) {
                increment(rules, id);
                increment(group.rule_ids, id);
            }
            groups.set(key, group);
        }
    }
    return {
        images: rows.length, by_split: sortedCounts(split), by_view: sortedCounts(view), by_mode: sortedCounts(mode),
        by_lens: sortedCounts(lens), by_state: sortedCounts(state), by_rule_id: sortedCounts(rules),
        failures, advisories: sortedCounts(advisories),
        groups: [...groups.keys()].sort().map(key => {
            const group = groups.get(key)!;
            return {...group, rule_ids: sortedCounts(group.rule_ids)};
        })
    };
}

function assertRows(rows: LensSupervisionRow[], lenses: LabelLensRelease, paths: Set<string>) {
    const known = new Set(lenses.catalog.lenses.map(lens => lens.id));
    let previous = '';
    for (const row of rows) {
        const path = key(row);
        const ids = row.active_lens_ids;
        if (!paths.delete(path) || path <= previous || !Array.isArray(ids)
            || ids.some((id, i) => !known.has(id) || (i > 0 && id <= ids[i - 1]))
            || !isDeepStrictEqual(row, {split: row.split, file_name: row.file_name, active_lens_ids: ids})) {
            throw new Error('Invalid supervision row or active lens IDs at ' + path);
        }
        previous = path;
    }
    if (paths.size) throw new Error('Missing supervision row for ' + paths.values().next().value);
}

/** Read the compact public gold independently. An omitted supplied lens is never a valid mask. */
function publishedGold(directory: string) {
    const gold = new Map<string, string[]>();
    for (const split of ['train', 'validation']) {
        const metadata = readFileSync(resolve(directory, split, 'metadata.jsonl'), 'utf8');
        for (const line of metadata.split('\n')) {
            if (!line) continue;
            const {file_name, labels}: PublishedMetadataRow = JSON.parse(line);
            const path = split + '/' + file_name;
            if (gold.has(path)) throw new Error('Duplicate public metadata path: ' + path);
            gold.set(path, labelLensRegistry.suppliedLensIds(labels));
        }
    }
    return gold;
}

/** Retain the audited bytes for the receipt. Reasons and task identifiers stay outside both uploads. */
export function writeReleaseSupervision(projectRoot: string, catalog: LabelLensRelease, pin: string,
    audit: ReleaseAudit) {
    const directory = resolve(projectRoot, 'out/dataset');
    const catalogBytes = serializeLabelLensRelease(catalog);
    if (!readFileSync(resolve(directory, LABEL_LENS_FILE)).equals(Buffer.from(catalogBytes))) {
        throw new Error('Released label-lens catalog differs from the audited source.');
    }
    const gold = publishedGold(directory);
    const rows = audit.map(({split, file_name, assessment}) => ({
        split, file_name, active_lens_ids: [...assessment.activeLensIds].sort()
    }));
    assertRows(rows, catalog, new Set(gold.keys()));
    for (const row of rows) {
        if (gold.get(key(row))!.some(id => !row.active_lens_ids.includes(id))) {
            throw new Error('Suppressed gold lens at ' + key(row));
        }
    }
    const {dataset, source, ontology} = catalog;
    const header = {schema_version: 1 as const, dataset, source, ontology,
        catalog_sha256: digestContent(catalogBytes).sha256, evidence_sha256: pin,
        supervision_policy_hash: supervisionPolicyHash};
    const bytes = serialize({...header, rows} satisfies SupervisionRelease);
    writeFileSync(resolve(directory, LENS_SUPERVISION_FILE), bytes, {flag: 'wx'});
    writeFileSync(resolve(projectRoot, 'temp/release-assets/lens-supervision-audit.json'),
        serialize({...header, counts: auditCounts(audit), rows: audit}), {flag: 'wx'});
    return new Map([[LABEL_LENS_FILE, digestContent(catalogBytes)], [LENS_SUPERVISION_FILE, digestContent(bytes)]]);
}

/** Verify a tagged pair without ever using the current checkout's lens membership on restore. */
export function supervisionBinding(catalogPath: string, sidecarPath: string, index?: AssetIndex): LensSupervisionBinding {
    const catalog: LabelLensRelease = JSON.parse(readFileSync(catalogPath, 'utf8'));
    const bytes = readFileSync(sidecarPath);
    const data: SupervisionRelease = JSON.parse(bytes.toString('utf8'));
    const {dataset, source, ontology} = catalog;
    const catalogHash = digestFile(catalogPath).sha256;
    const {evidence_sha256, supervision_policy_hash, rows} = data;
    if (catalog.schema_version !== 2 || catalog.supervision?.filename !== LENS_SUPERVISION_FILE
        || catalog.supervision.schema_version !== 1 || !sha256.test(evidence_sha256)
        || !sha256.test(supervision_policy_hash) || !Array.isArray(rows)
        || !isDeepStrictEqual(data, {schema_version: 1, dataset, source, ontology, catalog_sha256: catalogHash,
            evidence_sha256, supervision_policy_hash, rows})) {
        throw new Error('Invalid lens-supervision provenance or catalog checksum.');
    }
    if (index) assertRows(rows, catalog, new Set(index.label_sets.flatMap(group => group.samples.map(key))));
    return {
        schemaVersion: 1, filename: LENS_SUPERVISION_FILE, sha256: digestContent(bytes).sha256,
        catalog: {filename: LABEL_LENS_FILE, sha256: catalogHash},
        evidenceSha256: evidence_sha256, policyHash: supervision_policy_hash
    };
}
