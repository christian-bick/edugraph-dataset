import {describe, expect, it} from 'vitest';
import {
    assetIndexSampleMap, buildHuggingFaceAssetUrl, buildLocalAssetUrl, isAssetIndex, requestedLabelKey,
    type AssetIndex, type ReleasedAssetSample,
} from './asset-index-reader.ts';

const sample: ReleasedAssetSample = {
    split: 'validation', mode: 'solution', file_name: 'folder/a b.png', generator: 'g', view: 'v',
};
const index: AssetIndex = {
    schema_version: 1, generated_at: 'fixed', dataset: {repository: 'owner/test data', revision: 'v1/test'},
    label_sets: [{requested_labels: ['A', 'B'], samples: [sample]}],
};

describe('published asset reader', () => {
    it('matches exact label sets and keeps path components and the pinned revision distinct', () => {
        expect(isAssetIndex(index)).toBe(true);
        const groups = assetIndexSampleMap(index);
        expect(groups.get(requestedLabelKey(['B', 'A', 'A']))?.samples).toEqual([sample]);
        expect(groups.has(requestedLabelKey(['A']))).toBe(false);
        expect(buildHuggingFaceAssetUrl(index.dataset, sample)).toBe(
            'https://huggingface.co/datasets/owner/test%20data/resolve/v1%2Ftest/validation/folder/a%20b.png',
        );
        expect(buildLocalAssetUrl(sample)).toBe('/dataset/local/validation/folder/a%20b.png');
    });

    it('rejects unsupported, mutable or malformed evidence', () => {
        for (const candidate of [
            null, false, {}, {...index, generated_at: undefined}, {...index, dataset: null},
            {...index, dataset: {...index.dataset, revision: 'main'}}, {...index, label_sets: {}},
            {...index, label_sets: [{requested_labels: [42], samples: []}]},
            ...[{split: 'test'}, {mode: 'both'}, {view: null}, {file_name: 0}, {generator: false}]
                .map(fields => ({...index, label_sets: [{requested_labels: [], samples: [{...sample, ...fields}]}]})),
        ]) expect(isAssetIndex(candidate)).toBe(false);
    });
});
