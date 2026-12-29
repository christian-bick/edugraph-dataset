import {randomUUID} from 'node:crypto';
import {
    constants, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync
} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {buildAssetIndex, type AssetSplit} from './asset-index.ts';
import type {AssetIndexBundle, BuildAssetIndexBundleOptions} from './asset-index-builder.ts';
import {renameWithRetry} from './atomic-rename.ts';
import {type ContentDigest, digestContent, digestFile} from './content-identity.ts';
import {auditPublishedImages, formatDatasetImageAudit} from './dataset-image-audit.ts';
import {type MetadataRow, toPublishedMetadataRow} from './dataset-merge.ts';
import {rowTargetAssociations} from './dataset-metadata.ts';
import {datasetOutDir, UNION_DATASET_DIR} from './dataset-paths.ts';
import {readSharedSelection} from './evidence-pool.ts';
import {evidenceSplitReport} from './evidence-reports.ts';
import {evidenceRoot, withEvidenceWriter} from './evidence-store.ts';
import type {SampleSplit} from './generation.ts';
import {listUnionSpecs} from './spec-catalog.ts';

interface SelectedImage {
    row: MetadataRow;
    imagePath: string;
    image: ContentDigest;
}

type ReleaseSample = SelectedImage & {split: AssetSplit};

// A shared file can serve several standards. Bound the diagnostic for a missing whole split.
function affectedTargets(rows: ReleaseSample[]): string {
    const examples = new Map<string, string>();
    for (const {row} of rows) {
        for (const {spec, target_id} of rowTargetAssociations(row)) {
            const name = `${spec}:${target_id}`;
            const key = rows.length === 1 ? name : spec;
            if (!examples.has(key)) examples.set(key, name);
        }
    }
    return [...examples.values()].join(', ');
}

/** Project the shared physical selection once, without rerunning question-based deduplication. */
function releaseRows(samples: readonly (SelectedImage & {split: SampleSplit})[]): ReleaseSample[] {
    const paths = new Set<string>();
    return samples.map(({row, split, imagePath, image}) => {
        const key = `${split}/${row.file_name}`;
        if ((split !== 'train' && split !== 'val') || !/^[\w-]+\/[\w-]+\.png$/.test(row.file_name)
            || paths.has(key.toLowerCase())) {
            throw new Error(`Invalid or duplicate shared image path: ${key}`);
        }
        paths.add(key.toLowerCase());
        const sample: ReleaseSample = {row, split: split === 'train' ? 'train' : 'validation', imagePath, image};
        if (!lstatSync(imagePath, {throwIfNoEntry: false})?.isFile()) {
            throw new Error(`Missing shared image: ${key} for ${affectedTargets([sample])}.`);
        }
        return sample;
    });
}

function metadata(rows: ReleaseSample[], split: AssetSplit): string {
    return rows.filter(sample => sample.split === split)
        .map(({row}) => JSON.stringify(toPublishedMetadataRow(row)) + '\n').join('');
}

function directory(path: string): boolean {
    const info = lstatSync(path, {throwIfNoEntry: false});
    if (!info) return false;
    if (!info.isDirectory()) throw new Error(`Expected a regular directory: ${path}`);
    return true;
}

function verifyMergedUnion(union: string, rows: ReleaseSample[]) {
    const files = new Map<string, ContentDigest>();
    if (!directory(union)) {
        throw new Error(`Merged union dataset not found at ${union}. Affected targets include ${affectedTargets(rows)}. Run npm run merge:dataset first.`);
    }
    for (const split of ['train', 'validation'] as const) {
        const path = resolve(union, split, 'metadata.jsonl');
        const actual = directory(dirname(path)) && lstatSync(path, {throwIfNoEntry: false})?.isFile()
            ? readFileSync(path, 'utf8') : undefined;
        const expected = metadata(rows, split);
        files.set(`${split}/metadata.jsonl`, digestContent(expected));
        if (actual !== expected) {
            const lines = actual?.split('\n');
            const mismatch = expected.split('\n').findIndex((line, i) => line !== lines?.[i]);
            const selected = rows.filter(sample => sample.split === split);
            const affected = lines && selected[mismatch] ? [selected[mismatch]] : selected;
            throw new Error(`Merged ${split} metadata differs from the shared selection. Expected targets include ${affectedTargets(affected)}.`);
        }
    }
    for (const sample of rows) {
        const {row, split, image} = sample;
        const path = resolve(union, split, row.file_name);
        const actual = directory(dirname(path)) && lstatSync(path, {throwIfNoEntry: false})?.isFile()
            ? digestFile(path) : undefined;
        if (actual?.sha256 !== image.sha256 || actual.bytes !== image.bytes) {
            throw new Error(`Merged image differs from shared evidence: ${split}/${row.file_name} for ${affectedTargets([sample])}.`);
        }
        files.set(`${split}/${row.file_name}`, image);
    }
    return files;
}

/** Serialize beside the destination so a failed write or stale pin cannot truncate the live index. */
function withStagedIndex<T>(output: string, index: AssetIndexBundle['index'], commit: (file: string) => T): T {
    const parent = dirname(output);
    mkdirSync(parent, {recursive: true});
    const stage = mkdtempSync(resolve(parent, '.asset-index-'));
    try {
        const file = resolve(stage, 'asset-index.json');
        writeFileSync(file, `${JSON.stringify(index, null, 2)}\n`, {flag: 'wx'});
        return commit(file);
    } finally {
        rmSync(stage, {recursive: true, force: true});
    }
}

export function publishAssetIndex(projectRoot: string, output: string, {index, evidenceId}: AssetIndexBundle): void {
    withStagedIndex(output, index, file =>
        withEvidenceWriter(evidenceRoot(projectRoot), evidenceId ?? null, () => renameWithRetry(file, output)));
}

export async function sharedAssetBundle(options: BuildAssetIndexBundleOptions): Promise<AssetIndexBundle | null> {
    return (await readSharedBundle(options))?.bundle ?? null;
}

interface SelectionOptions {
    strict: boolean;
    requested?: readonly string[];
    eligible?: readonly string[];
    preview?: boolean;
}

type Selection = NonNullable<Awaited<ReturnType<typeof readSharedSelection>>>;

function projectRows({samples, ...snapshot}: Selection, specs: readonly string[]) {
    return {...snapshot, specs, rows: releaseRows(samples)};
}

type ReleaseRows = ReturnType<typeof projectRows>;

/** Use one audited projection for the entire operation. Only explicit local Preview may include isolated specs. */
async function selectedRows(projectRoot: string, {strict, requested, eligible, preview}: SelectionOptions) {
    const release = preview ? undefined : eligible ?? await listUnionSpecs();
    const selected = requested ?? release;
    if (!selected?.length && !preview) throw new Error('No non-isolated specs are available for the union.');
    const selection = await readSharedSelection(projectRoot, selected, strict, release);
    if (!selection) return null;
    return projectRows(selection, selected ?? selection.manifest.specs);
}

function indexBundle({evidenceId, rows, targetLabels}: ReleaseRows, repository: string, revision: string, generatedAt?: string) {
    return {
        evidenceId,
        index: buildAssetIndex({rows, targetLabels, repository, revision, generatedAt}),
        localAssets: new Map(rows.map(({row, split, imagePath}) => [`${split}/${row.file_name}`, imagePath])),
        localDigests: new Map(rows.map(({row, split, image}) => [`${split}/${row.file_name}`, image]))
    };
}

/** Release tracing also needs the exact audited manifest. Keep it out of the public bundle. */
export async function readSharedBundle(options: BuildAssetIndexBundleOptions, eligible?: readonly string[]) {
    const {projectRoot, repository, revision, requireMergedUnion = false} = options;
    const preview = options.includeIsolatedForPreview && repository === 'local' && !requireMergedUnion;
    const selection = await selectedRows(projectRoot, {
        strict: requireMergedUnion, requested: options.specNames, eligible, preview
    });
    if (!selection) return null;
    if (requireMergedUnion) verifyMergedUnion(datasetOutDir(projectRoot, UNION_DATASET_DIR), selection.rows);
    return {bundle: indexBundle(selection, repository, revision), manifest: selection.manifest};
}

function writeUnion(stage: string, rows: ReleaseSample[]) {
    for (const {row, split, imagePath} of rows) {
        const destination = resolve(stage, split, row.file_name);
        mkdirSync(dirname(destination), {recursive: true});
        copyFileSync(imagePath, destination, constants.COPYFILE_EXCL);
    }
    for (const split of ['train', 'validation'] as const) {
        mkdirSync(resolve(stage, split), {recursive: true});
        writeFileSync(resolve(stage, split, 'metadata.jsonl'), metadata(rows, split), {flag: 'wx'});
    }
    const audit = auditPublishedImages(stage);
    console.log(formatDatasetImageAudit(audit));
    if (audit.issues.length) throw new Error('Shared union failed the image byte audit.');
    // Recheck the staged files against the pinned bytes, including independent solution draws.
    return verifyMergedUnion(stage, rows);
}

/** The derived release directory changes only after the complete staged selection passes audit. */
export async function mergeSharedEvidence(projectRoot: string, specNames?: readonly string[]): Promise<boolean> {
    const selection = await selectedRows(projectRoot, {strict: true, requested: specNames});
    if (!selection) return false;
    publishUnion(projectRoot, selection);
    return true;
}

function publishUnion(projectRoot: string, selection: ReleaseRows, stagedIndex?: {file: string; output: string}) {
    const {rows} = selection;
    const union = datasetOutDir(projectRoot, UNION_DATASET_DIR);
    const parent = dirname(union);
    if (!directory(parent)) mkdirSync(parent, {recursive: true});
    const lock = resolve(parent, '.dataset-merge.lock');
    const backup = resolve(parent, `.dataset-previous-${randomUUID()}`);
    writeFileSync(lock, String(process.pid), {flag: 'wx'});
    let stage: string | undefined;
    try {
        stage = mkdtempSync(resolve(parent, '.dataset-merge-'));
        const files = writeUnion(stage, rows);
        const prepared = stage;
        const previous = withEvidenceWriter(evidenceRoot(projectRoot), selection.evidenceId, () => {
            const existing = directory(union);
            if (existing) renameWithRetry(union, backup);
            let installed = false;
            try {
                renameWithRetry(prepared, union);
                installed = true;
                if (stagedIndex) renameWithRetry(stagedIndex.file, stagedIndex.output);
            } catch (error) {
                if (installed) renameWithRetry(union, prepared);
                if (existing) renameWithRetry(backup, union);
                throw error;
            }
            return existing;
        });
        stage = undefined;
        if (previous) rmSync(backup, {recursive: true, force: true});
        console.log(`Merged ${rows.length} shared images from ${selection.specs.join(', ')} into ${union}.`);
        return files;
    } finally {
        rmSync(lock, {force: true});
        if (stage) rmSync(stage, {recursive: true, force: true});
    }
}

export async function declaredReleaseSpecs(requested: readonly string[]) {
    const eligible = await listUnionSpecs();
    if (!eligible.length || !isDeepStrictEqual(eligible, requested)) {
        throw new Error(`Expected the declared release order: ${eligible.join(',')}.`);
    }
    return eligible;
}

export interface ReleasePreparation {
    projectRoot: string;
    specNames: readonly string[];
    repository: string;
    revision: string;
    pin: string;
    generatedAt: string;
    indexPath: string;
}

/** Audit one pinned snapshot offline and install the verified union and its index under one writer lock. */
export async function publishSharedRelease(options: ReleasePreparation) {
    const {projectRoot, specNames, repository, revision, pin, generatedAt, indexPath} = options;
    const eligible = await declaredReleaseSpecs(specNames);
    if (!/^[a-f0-9]{64}$/.test(pin)) throw new Error('Expected a release evidence SHA-256 pin.');
    if (!Number.isFinite(Date.parse(generatedAt))) throw new Error('Expected a release timestamp.');
    const shared = await readSharedSelection(projectRoot, eligible, true, eligible, pin);
    if (!shared || shared.evidenceId !== pin) throw new Error('Missing pinned release evidence.');
    const selection = projectRows(shared, eligible);
    for (const spec of eligible) {
        const report = evidenceSplitReport(selection.manifest, spec);
        console.log(report.summary);
        console.log(`Matched paths: ${report.matched}, ${report.trainRepresented} with training evidence. `
            + `Validation allocation: ${report.realized} of ${report.allocated}.`);
        if (report.hasErrors) throw new Error(`Shared split integrity failed for ${spec}.`);
    }
    const bundle = indexBundle(selection, repository, revision, generatedAt);
    const files = withStagedIndex(indexPath, bundle.index, file =>
        publishUnion(projectRoot, selection, {file, output: indexPath}));
    return {bundle, manifest: selection.manifest, eligible, files};
}
