import {existsSync} from 'node:fs';
import { resolve } from 'node:path';
import {
    buildAssetIndex,
    targetLookupKey,
    type AssetIndex,
    type AssetSplit,
} from './asset-index.ts';
import {
    addRowTargetAssociations,
    claimFingerprint,
    emptyFingerprintIndex,
    groupIntoExercises,
    rowTargetAssociations,
    rowTaskFingerprint,
    selectUnionExercises,
    type FingerprintIndex,
    type MetadataRow,
} from './dataset-merge.ts';
import { datasetDirForSpec, datasetOutDir, UNION_DATASET_DIR } from './dataset-paths.ts';
import {listUnionSpecs, loadTargets} from './spec-catalog.ts';
import { normalizeAndValidateSpec, normalizeTargetLabels } from './spec-validator.ts';
import {readDatasetSnapshot, type DatasetSnapshot} from './dataset-store.ts';
import {sharedAssetBundle} from './evidence-release.ts';
import type {ContentDigest} from './content-identity.ts';

export interface AssetIndexBundle {
    index: AssetIndex;
    /** Pins a shared local projection to the exact evidence generation, including image-only changes. */
    evidenceId?: string;
    /** Local source image paths keyed by `<split>/<file_name>`. */
    localAssets: Map<string, string>;
    /** Expected bytes for the same selected paths when publishing a shared local snapshot. */
    localDigests?: ReadonlyMap<string, ContentDigest>;
}

interface SelectedRows {
    rows: Array<{ split: AssetSplit; row: MetadataRow }>;
    contentIndex: FingerprintIndex;
    localAssets: Map<string, string>;
    canonicalRows: Map<string, MetadataRow[]>;
}

const localAssetKey = (split: AssetSplit, fileName: string): string =>
    `${split}/${fileName.replaceAll('\\', '/')}`;

function readSpecSplit(snapshot: DatasetSnapshot, split: AssetSplit): MetadataRow[] {
    return snapshot.rows(split === 'train' ? 'train' : 'val') as MetadataRow[];
}

function selectSplitRows(
    projectRoot: string,
    split: AssetSplit,
    specNames: string[],
    excludedContent?: FingerprintIndex,
    inheritedCanonicalRows: Map<string, MetadataRow[]> = new Map(),
): SelectedRows {
    const taskIndex = emptyFingerprintIndex();
    const contentIndex = emptyFingerprintIndex();
    const rows: SelectedRows['rows'] = [];
    const localAssets = new Map<string, string>();
    const canonicalRows = new Map(inheritedCanonicalRows);

    for (const specName of specNames) {
        const specDir = datasetOutDir(projectRoot, datasetDirForSpec(specName));
        const snapshot = readDatasetSnapshot(specDir);
        const { kept, dropped } = selectUnionExercises(
            groupIntoExercises(readSpecSplit(snapshot, split)),
            taskIndex,
            excludedContent,
        );
        for (const exercise of kept) {
            canonicalRows.set(`${exercise.view}\0${exercise.taskFingerprint}`, exercise.rows);
            claimFingerprint(contentIndex, exercise.view, exercise.contentFingerprint);
            for (const row of exercise.rows) {
                rows.push({ split, row });
                localAssets.set(
                    localAssetKey(split, row.file_name),
                    snapshot.imagePath(split === 'train' ? 'train' : 'val', row.sample_key),
                );
            }
        }
        for (const exercise of dropped) {
            const canonical = canonicalRows.get(`${exercise.view}\0${exercise.taskFingerprint}`);
            if (!canonical) continue;
            const associations = exercise.rows.flatMap(rowTargetAssociations);
            const matchingQuestionRows = canonical.filter(row =>
                row.mode === 'question' && rowTaskFingerprint(row) === exercise.taskFingerprint);
            for (const row of matchingQuestionRows.length > 0 ? matchingQuestionRows : canonical.slice(0, 1)) {
                addRowTargetAssociations(row, associations);
            }
        }
    }
    return { rows, contentIndex, localAssets, canonicalRows };
}

async function loadTargetLabels(specNames: string[]): Promise<Map<string, readonly string[]>> {
    const targetLabels = new Map<string, readonly string[]>();
    for (const specName of specNames) {
        const result = await normalizeAndValidateSpec(specName);
        if (result.errors.length > 0) {
            throw new Error(`Cannot index invalid spec "${specName}":\n${result.errors.join('\n')}`);
        }
        // Include every source target, not only the current overlap representative:
        // retained generated rows can name whichever equivalent target represented it.
        for (const target of normalizeTargetLabels(await loadTargets(specName))) {
            targetLabels.set(targetLookupKey(specName, target.id), target.labels);
        }
    }
    return targetLabels;
}

export interface BuildAssetIndexBundleOptions {
    projectRoot: string;
    repository: string;
    revision: string;
    requireMergedUnion?: boolean;
    /** Explicit local refresh may inspect isolated consumers when a shared pool has been adopted. */
    includeIsolatedForPreview?: boolean;
    specNames?: string[];
    targetLabels?: Map<string, readonly string[]>;
}

/** Adopted projects use the pinned projection directly. Fingerprint precedence belongs to independent stores only. */
export async function buildAssetIndexBundle(options: BuildAssetIndexBundleOptions): Promise<AssetIndexBundle> {
    const shared = await sharedAssetBundle(options);
    if (shared) return shared;
    const {projectRoot, repository, revision, requireMergedUnion = false,
        specNames: requestedSpecNames, targetLabels: providedTargetLabels} = options;
    const specNames = requestedSpecNames ?? await listUnionSpecs();
    if (specNames.length === 0) throw new Error('No non-isolated specs are available for the union.');

    const missingSpecs = specNames.filter(specName =>
        !existsSync(datasetOutDir(projectRoot, datasetDirForSpec(specName))));
    if (missingSpecs.length > 0) {
        throw new Error(`Generated datasets missing for: ${missingSpecs.join(', ')}.`);
    }

    const train = selectSplitRows(projectRoot, 'train', specNames);
    const validation = selectSplitRows(
        projectRoot,
        'validation',
        specNames,
        train.contentIndex,
        train.canonicalRows,
    );
    const selectedRows = [...train.rows, ...validation.rows];
    const localAssets = new Map([...train.localAssets, ...validation.localAssets]);

    for (const [key, imagePath] of localAssets) {
        if (!existsSync(imagePath)) throw new Error(`Generated image missing for selected row: ${key}.`);
    }

    if (requireMergedUnion) {
        const unionDir = datasetOutDir(projectRoot, UNION_DATASET_DIR);
        if (!existsSync(unionDir)) {
            throw new Error(`Merged union dataset not found at ${unionDir}. Run npm run merge:dataset first.`);
        }
        for (const { split, row } of selectedRows) {
            if (!existsSync(resolve(unionDir, split, row.file_name))) {
                throw new Error(`Union image missing for selected row: ${split}/${row.file_name}.`);
            }
        }
    }

    return {
        index: buildAssetIndex({
            rows: selectedRows,
            targetLabels: providedTargetLabels ?? await loadTargetLabels(specNames),
            repository,
            revision,
        }),
        localAssets,
    };
}
