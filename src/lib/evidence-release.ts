import {randomUUID} from 'node:crypto';
import {
    constants, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync
} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {buildAssetIndex, type AssetSplit} from './asset-index.ts';
import type {AssetIndexBundle, BuildAssetIndexBundleOptions} from './asset-index-builder.ts';
import {auditPublishedImages, formatDatasetImageAudit} from './dataset-image-audit.ts';
import {type MetadataRow, toPublishedMetadataRow} from './dataset-merge.ts';
import {datasetOutDir, UNION_DATASET_DIR} from './dataset-paths.ts';
import {readSharedSelection} from './evidence-pool.ts';
import type {SampleSplit} from './generation.ts';
import {listUnionSpecs} from './spec-catalog.ts';

interface ReleaseSample {
    split: AssetSplit;
    row: MetadataRow;
    imagePath: string;
}

/** Project the shared physical selection once, without rerunning question-based deduplication. */
function releaseRows(samples: readonly {row: MetadataRow; split: SampleSplit; imagePath: string}[]): ReleaseSample[] {
    const paths = new Set<string>();
    return samples.map(({row, split, imagePath}) => {
        const key = `${split}/${row.file_name}`;
        if ((split !== 'train' && split !== 'val') || !/^[\w-]+\/[\w-]+\.png$/.test(row.file_name)
            || paths.has(key.toLowerCase())) {
            throw new Error(`Invalid or duplicate shared image path: ${key}`);
        }
        paths.add(key.toLowerCase());
        if (!lstatSync(imagePath, {throwIfNoEntry: false})?.isFile()) throw new Error(`Missing shared image: ${key}`);
        return {row, split: split === 'train' ? 'train' : 'validation', imagePath};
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

function verifyMergedUnion(union: string, rows: ReleaseSample[]): void {
    if (!directory(union)) throw new Error(`Merged union dataset not found at ${union}. Run npm run merge:dataset first.`);
    for (const split of ['train', 'validation'] as const) {
        const path = resolve(union, split, 'metadata.jsonl');
        if (!directory(dirname(path)) || !lstatSync(path, {throwIfNoEntry: false})?.isFile()
            || readFileSync(path, 'utf8') !== metadata(rows, split)) {
            throw new Error(`Merged ${split} metadata differs from the shared selection.`);
        }
    }
    for (const {row, split, imagePath} of rows) {
        const path = resolve(union, split, row.file_name);
        if (!directory(dirname(path)) || !lstatSync(path, {throwIfNoEntry: false})?.isFile()
            || !readFileSync(path).equals(readFileSync(imagePath))) {
            throw new Error(`Merged image differs from shared evidence: ${split}/${row.file_name}`);
        }
    }
}

export async function sharedAssetBundle(options: BuildAssetIndexBundleOptions): Promise<AssetIndexBundle | null> {
    const {projectRoot, repository, revision, requireMergedUnion = false} = options;
    const preview = options.includeIsolatedForPreview && repository === 'local' && !requireMergedUnion;
    const specs = options.specNames ?? (preview ? undefined : await listUnionSpecs());
    const selection = await readSharedSelection(projectRoot, specs, requireMergedUnion);
    if (!selection) return null;
    const rows = releaseRows(selection.samples);
    if (requireMergedUnion) verifyMergedUnion(datasetOutDir(projectRoot, UNION_DATASET_DIR), rows);
    // The audited plan always wins over a caller's cached lookup for the same target.
    const targetLabels = new Map([...(options.targetLabels ?? []), ...selection.targetLabels]);
    return {
        evidenceId: selection.evidenceId,
        index: buildAssetIndex({rows, targetLabels, repository, revision}),
        localAssets: new Map(rows.map(({row, split, imagePath}) => [`${split}/${row.file_name}`, imagePath]))
    };
}

function writeUnion(stage: string, rows: ReleaseSample[]): void {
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
}

/** The derived release directory changes only after the complete staged selection passes audit. */
export async function mergeSharedEvidence(projectRoot: string, specNames: string[]): Promise<boolean> {
    const selection = await readSharedSelection(projectRoot, specNames, true);
    if (!selection) return false;
    const rows = releaseRows(selection.samples);
    const union = datasetOutDir(projectRoot, UNION_DATASET_DIR);
    const parent = dirname(union);
    if (!directory(parent)) mkdirSync(parent, {recursive: true});
    const lock = resolve(parent, '.dataset-merge.lock');
    const backup = resolve(parent, `.dataset-previous-${randomUUID()}`);
    writeFileSync(lock, String(process.pid), {flag: 'wx'});
    let stage: string | undefined;
    try {
        stage = mkdtempSync(resolve(parent, '.dataset-merge-'));
        writeUnion(stage, rows);
        const previous = directory(union);
        if (previous) renameSync(union, backup);
        try {
            renameSync(stage, union);
            stage = undefined;
        } catch (error) {
            if (previous) renameSync(backup, union);
            throw error;
        }
        if (previous) rmSync(backup, {recursive: true, force: true});
        console.log(`Merged ${rows.length} shared images from ${specNames.join(', ')} into ${union}.`);
        return true;
    } finally {
        rmSync(lock, {force: true});
        if (stage) rmSync(stage, {recursive: true, force: true});
    }
}
