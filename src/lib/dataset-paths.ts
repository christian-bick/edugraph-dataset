import { resolve } from 'path';

/**
 * Only the published union has a materialized dataset directory. Keep the
 * historical dataset-<spec> names as stable VQA owner namespaces. A consumer's
 * evidence may live entirely under other owners.
 */

export const UNION_DATASET_DIR = 'dataset';
export const DATASET_DIR_PREFIX = 'dataset-';

/**
 * Reserved spec name addressing the merged union dataset. Every script takes
 * `--spec`; this is the one value that is not a spec module.
 */
export const UNION_SPEC = 'union';

export function isUnionSpec(specName: string): boolean {
    return specName === UNION_SPEC;
}

/** VQA cache namespace for a physical owner, e.g. `ccss` -> `dataset-ccss`. */
export function datasetDirForSpec(specName: string): string {
    if (!specName) {
        throw new Error('datasetDirForSpec requires a spec name.');
    }
    if (isUnionSpec(specName)) {
        throw new Error(`"${UNION_SPEC}" is the merged dataset, not a spec module.`);
    }
    if (specName.startsWith(DATASET_DIR_PREFIX)) {
        throw new Error(`Expected a spec name but received a dataset folder name: "${specName}".`);
    }
    return `${DATASET_DIR_PREFIX}${specName}`;
}

/** Resolve the stable namespace for a standard or the union. */
export function resolveDatasetDir(specName: string): string {
    if (!specName) {
        throw new Error(`resolveDatasetDir requires a spec name, or "${UNION_SPEC}" for the merged dataset.`);
    }
    return isUnionSpec(specName) ? UNION_DATASET_DIR : datasetDirForSpec(specName);
}

/** Only the materialized public union lives under out/dataset/. */
export function unionOutDir(projectRoot: string): string {
    return resolve(projectRoot, 'out', UNION_DATASET_DIR);
}

/** Absolute path of a dataset's VQA validation cache. */
export function vqaCacheDir(projectRoot: string, dirName: string): string {
    return resolve(projectRoot, 'cache', 'vqa-validation', dirName);
}

/** Repo-relative path of a dataset's VQA validation cache, for git-based tooling. */
export function vqaCacheRelDir(dirName: string): string {
    return `cache/vqa-validation/${dirName}`;
}
