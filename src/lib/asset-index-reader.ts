import {labelSetKey} from './label-set-identity.ts';

export const ASSET_INDEX_SCHEMA_VERSION = 1;

export type AssetSplit = 'train' | 'validation';
export type AssetMode = 'question' | 'solution';

export interface ReleasedAssetSample {
    split: AssetSplit;
    file_name: string;
    generator: string;
    view: string;
    mode: AssetMode;
}

export interface ReleasedAssetLabelSet {
    requested_labels: string[];
    samples: ReleasedAssetSample[];
}

export interface AssetIndex {
    schema_version: number;
    generated_at: string;
    dataset: {
        repository: string;
        revision: string;
    };
    label_sets: ReleasedAssetLabelSet[];
}

export const requestedLabelKey = labelSetKey;

export function assetIndexSampleMap(index: AssetIndex): Map<string, ReleasedAssetLabelSet> {
    return new Map(index.label_sets.map(group => [requestedLabelKey(group.requested_labels), group]));
}

export function buildHuggingFaceAssetUrl(
    dataset: AssetIndex['dataset'],
    sample: Pick<ReleasedAssetSample, 'split' | 'file_name'>,
): string {
    const repository = dataset.repository.split('/').map(encodeURIComponent).join('/');
    const revision = encodeURIComponent(dataset.revision);
    const fileName = sample.file_name.split('/').map(encodeURIComponent).join('/');
    return `https://huggingface.co/datasets/${repository}/resolve/${revision}/${sample.split}/${fileName}`;
}

export function buildLocalAssetUrl(
    sample: Pick<ReleasedAssetSample, 'split' | 'file_name'>,
): string {
    const fileName = sample.file_name.split('/').map(encodeURIComponent).join('/');
    return `/dataset/local/${sample.split}/${fileName}`;
}

export function isAssetIndex(value: unknown): value is AssetIndex {
    if (!value || typeof value !== 'object') return false;
    const index = value as Partial<AssetIndex>;
    if (index.schema_version !== ASSET_INDEX_SCHEMA_VERSION
        || typeof index.generated_at !== 'string'
        || !index.dataset
        || typeof index.dataset.repository !== 'string'
        || !index.dataset.repository.trim()
        || typeof index.dataset.revision !== 'string'
        || !index.dataset.revision.trim()
        || index.dataset.revision === 'main'
        || !Array.isArray(index.label_sets)) return false;

    return index.label_sets.every(group =>
        Array.isArray(group.requested_labels)
        && group.requested_labels.every(label => typeof label === 'string')
        && Array.isArray(group.samples)
        && group.samples.every(sample =>
            (sample.split === 'train' || sample.split === 'validation')
            && typeof sample.file_name === 'string'
            && typeof sample.generator === 'string'
            && typeof sample.view === 'string'
            && (sample.mode === 'question' || sample.mode === 'solution')));
}
