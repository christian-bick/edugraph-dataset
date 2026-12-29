import {resolve} from 'node:path';
import {datasetDirForSpec, vqaCacheRelDir} from './dataset-paths.ts';
import {type EvidenceManifest, type PoolSample, projectEvidence} from './evidence-manifest.ts';
import {DEFAULT_VAL_RATIO, isValTuple} from './generation.ts';
import {findLeafModules} from './module-resolver.ts';
import {buildSplitIntegrityReport} from './split-report.ts';
import type {VqaCacheEntry} from './vqa-cache.ts';

type Paths = EvidenceManifest['paths'];

function physicalSamples(manifest: EvidenceManifest, paths: Paths): PoolSample[] {
    const indices = new Set(paths.flatMap(path => path.bindings.map(binding => binding.index)));
    const samples = manifest.samples.filter((_, index) => indices.has(index));
    if (!samples.length || samples.length !== indices.size) throw new Error('Empty or invalid shared sample selection.');
    return samples;
}

/** Preserve physical provenance for replay and QA, even for an association-only consumer. */
export function physicalEvidenceForSpec(manifest: EvidenceManifest, spec: string) {
    return physicalSamples(manifest, projectEvidence(manifest, [spec]).paths);
}

function moduleIds(root: string, filter?: string) {
    if (!filter) return;
    return new Set(findLeafModules(root)
        .filter(m => m.id === filter || m.relativePath === filter || m.category === filter)
        .map(m => m.id));
}

const physicalKey = ({row, image}: PoolSample) => JSON.stringify([row.spec, row.sample_key, image.sha256]);

export function evidenceValidationScope(manifest: EvidenceManifest, spec: string, projectRoot: string,
    generator?: string, view?: string) {
    const generators = moduleIds(resolve(projectRoot, 'src/generators'), generator);
    const views = moduleIds(resolve(projectRoot, 'src/visuals/views'), view);
    const references = physicalEvidenceForSpec(manifest, spec).filter(({row}) =>
        (!generators || generators.has(row.generator)) && (!views || views.has(row.view)));
    // Keep both physical modes reviewable when a historical association uses only one.
    const pair = ({row, split}: PoolSample) => JSON.stringify([row.spec, row.target_id, row.generator, row.view, split, row.instance]);
    const selected = new Set(references.map(pair));
    const samples = manifest.samples.filter(sample => selected.has(pair(sample)));
    if (!samples.length) throw new Error('No matching shared evidence images found to validate.');
    const keys = new Set(samples.map(physicalKey));
    return {samples, selected: (row: PoolSample) => keys.has(physicalKey(row))};
}

export function evidenceSummary(samples: readonly PoolSample[], spec: string): string {
    const owners = new Map<string, number>();
    for (const {row} of samples) owners.set(row.spec, (owners.get(row.spec) ?? 0) + 1);
    const breakdown = [...owners].map(([owner, count]) => `${owner} ${count}`).join(', ');
    return `${spec} references ${samples.length} physical images (${breakdown}).`;
}

/** Count allocation by pinned identity. Split integrity and coverage count each physical row once. */
export function evidenceSplitReport(manifest: EvidenceManifest, spec: string) {
    const {paths} = projectEvidence(manifest, [spec]);
    const samples = physicalSamples(manifest, paths);
    const rows = (split: 'train' | 'val') => samples.filter(s => s.split === split).map(({row}) => ({
        ...row, target_id: JSON.stringify([row.spec, row.target_id]), target_associations: []
    }));
    const {trainRows, valRows, valShare, leaks, redundancy, viewCoverage, labelCoverage, hasErrors} =
        buildSplitIntegrityReport(rows('train'), rows('val'), DEFAULT_VAL_RATIO);
    const allocated = paths.filter(path => {
        const {row} = manifest.samples[path.bindings[0].index];
        return isValTuple(path.targetId, row.generator, row.view, DEFAULT_VAL_RATIO);
    });
    const represented = (path: Paths[number], split: 'train' | 'val') =>
        path.bindings.some(ref => manifest.samples[ref.index].split === split);
    const unrealized = allocated.filter(path => !represented(path, 'val')).map(path => {
        const {row} = manifest.samples[path.bindings[0].index];
        return `${path.consumers[0].ids[0]} (${path.spec}:${path.targetId} · ${row.generator}/${row.view})`;
    });
    return {
        summary: evidenceSummary(samples, spec), trainRows, valRows, valShare,
        matched: paths.length, trainRepresented: paths.filter(path => represented(path, 'train')).length,
        allocated: allocated.length, realized: allocated.length - unrealized.length, unrealized,
        uncoveredViews: viewCoverage.filter(view => !view.valRows).map(view => view.view),
        uncoveredLabels: labelCoverage.filter(label => !label.valRows).map(label => label.label),
        leaks, redundancy, hasErrors
    };
}

function cacheIndex(content: string) {
    const byKey = new Map<string, VqaCacheEntry>();
    const bySample = new Map<string, VqaCacheEntry>();
    for (const line of content.split('\n')) {
        if (!line.trim()) continue;
        const entry: VqaCacheEntry = JSON.parse(line);
        byKey.set(entry.validation_cache_key, entry);
        const previous = bySample.get(entry.sample_key);
        if (!previous || previous.validated_at < entry.validated_at) bySample.set(entry.sample_key, entry);
    }
    return {byKey, bySample};
}

/** Compare active physical identities to their owner's cache at the requested Git revision.
 * A Git cache alone cannot reconstruct an old curriculum projection or its removed links.
 */
export function evidenceChurn(manifest: EvidenceManifest, spec: string, readAtRef: (path: string) => string) {
    const samples = physicalEvidenceForSpec(manifest, spec);
    const files = new Map<string, ReturnType<typeof cacheIndex>>();
    const stats = {stable: 0, added: 0, renderChanged: [] as string[], attemptShifted: [] as string[], seedSchemeChanged: [] as string[]};
    for (const {row, image, qaKey} of samples) {
        const file = `${vqaCacheRelDir(datasetDirForSpec(row.spec))}/${row.generator}.jsonl`;
        let index = files.get(file);
        if (!index) {
            index = cacheIndex(readAtRef(file));
            files.set(file, index);
        }
        // Identical bytes and context can share one cache entry with another sample key.
        const entry = index.bySample.get(row.sample_key) ?? index.byKey.get(qaKey);
        const name = `${row.spec}:${row.sample_key}`;
        if (!entry) stats.added++;
        else if (entry.image_sha256 === image.sha256) stats.stable++;
        else if (entry.attempt !== row.attempt) stats.attemptShifted.push(name);
        else if (entry.seed !== row.seed) stats.seedSchemeChanged.push(name);
        else stats.renderChanged.push(name);
    }
    return {summary: evidenceSummary(samples, spec), ...stats,
        changed: stats.renderChanged.length + stats.attemptShifted.length + stats.seedSchemeChanged.length};
}
