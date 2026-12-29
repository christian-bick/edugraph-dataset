import {readFileSync} from 'node:fs';
import {isDeepStrictEqual} from 'node:util';
import {type AssetIndex, assetIndexSampleMap, isAssetIndex, requestedLabelKey} from './asset-index.ts';
import type {EvidenceManifest} from './evidence-manifest.ts';
import {evidenceRoot} from './evidence-pool.ts';
import {declaredReleaseSpecs, publishSharedRelease, readSharedBundle, type ReleasePreparation} from './evidence-release.ts';
import {assertEvidencePin, evidenceRead, readEvidenceStore} from './evidence-store.ts';
import {loadTargets} from './spec-catalog.ts';

interface ReleaseTraceOptions {
    projectRoot: string;
    specNames: string[];
    repository: string;
    revision: string;
    index: unknown;
    /** Optional immutable pre-promotion snapshot for a full-union rehearsal. */
    baseline?: string;
}

/** A changed source pin or a missing store affects the entire module, including its aliases. */
async function releaseScope(specs: string[]) {
    const entries = await Promise.all(specs.map(async spec => {
        const targets = await loadTargets(spec);
        if (!targets.length) return `${spec} (no active targets)`;
        return `${spec}:${targets[0].id} (${targets.length} target${targets.length === 1 ? '' : 's'})`;
    }));
    return entries.join(', ');
}

async function compareRehearsal(root: string, baseline: string, manifest: EvidenceManifest, specs: string[]) {
    const previous = evidenceRead(() => readEvidenceStore<EvidenceManifest>(root, baseline)!.manifest);
    // Eligibility can change in staging. Everything else, including the owner, source IDs,
    // binding receipts, split, bytes and review key, must survive the promotion.
    const promoted = {...previous, paths: previous.paths.map(path => ({...path, isolated: false}))};
    if (!isDeepStrictEqual(previous.specs, specs) || !isDeepStrictEqual(promoted, manifest)) {
        const changed = specs.filter(spec => previous.sources[spec] !== manifest.sources[spec]);
        const scope = changed.length ? ` Source snapshot changed for ${await releaseScope(changed)}.` : '';
        throw new Error(`Full release selection differs from the simulated union at ${baseline}.${scope}`);
    }
}

/** Revisit every authored ID, including those omitted from the representative-only public projection. */
async function traceSpec(spec: string, manifest: EvidenceManifest, groups: ReturnType<typeof assetIndexSampleMap>) {
    const targets = await loadTargets(spec);
    const requests = new Map<string, string[]>();
    for (const {id, labels} of targets) {
        const key = requestedLabelKey(labels);
        const ids = requests.get(key) ?? [];
        ids.push(id);
        requests.set(key, ids);
    }

    const matched = new Set<string>();
    const images = new Set<number>();
    let paths = 0;
    let associations = 0;
    for (const path of manifest.paths) {
        const consumer = path.consumers.find(c => c.spec === spec);
        if (!consumer) continue;
        const [key, generator, view] = JSON.parse(path.key) as string[];
        const ids = requests.get(key);
        if (!ids || !isDeepStrictEqual(ids, consumer.ids)) {
            throw new Error(`Authored IDs differ for ${spec}:${ids ?? consumer.ids} on ${generator}/${view}. Stored IDs: ${consumer.ids}.`);
        }
        const samples = groups.get(key)?.samples;
        for (const {index} of path.bindings) {
            const {row, split} = manifest.samples[index];
            const expected = {
                split: split === 'train' ? 'train' : 'validation',
                file_name: row.file_name, mode: row.mode, generator, view
            };
            if (!samples?.some(sample => isDeepStrictEqual(sample, expected))) {
                throw new Error(`Missing released evidence for ${spec}:${ids} at ${expected.split}/${expected.file_name}.`);
            }
            images.add(index);
        }
        matched.add(key);
        paths++;
        associations += ids.length;
    }
    for (const [key, ids] of requests) {
        if (!matched.has(key)) throw new Error(`No shared evidence path for ${spec}:${ids}.`);
    }
    return {spec, targets: targets.length, labelSets: requests.size, paths, associations, images: images.size};
}

function assertReleaseIndex(index: unknown, repository: string, revision: string): asserts index is AssetIndex {
    if (!isAssetIndex(index) || index.dataset.repository !== repository || index.dataset.revision !== revision) {
        throw new Error(`Expected a release asset index for ${repository}@${revision}.`);
    }
}

/** Check the actual release files offline. This supplements per-spec asset-index validation. */
export async function traceReleaseEvidence(options: ReleaseTraceOptions) {
    const {projectRoot, specNames, repository, revision, index, baseline} = options;
    const eligible = await declaredReleaseSpecs(specNames);
    assertReleaseIndex(index, repository, revision);

    // Strict selection checks current plans, annotations and cached QA, then verifies
    // both JSONL files and every merged PNG against the same immutable snapshot.
    const result = await readSharedBundle({projectRoot, specNames, repository, revision, requireMergedUnion: true}, eligible);
    if (!result) {
        throw new Error(`Release tracing requires a shared evidence snapshot. Missing coverage for ${await releaseScope(eligible)}.`);
    }
    return traceSelection(projectRoot, eligible, result, index, baseline);
}

/** Read the serialized release index back from disk and trace every authored alias against the same audited rows. */
export async function prepareReleaseEvidence(options: ReleasePreparation) {
    const {projectRoot, indexPath, repository, revision, generatedAt} = options;
    const result = await publishSharedRelease(options);
    const index: unknown = JSON.parse(readFileSync(indexPath, 'utf8'));
    assertReleaseIndex(index, repository, revision);
    if (index.generated_at !== generatedAt) throw new Error('Released asset index timestamp differs from the release source.');
    const trace = await traceSelection(projectRoot, result.eligible, result, index);
    return {...trace, files: result.files};
}

async function traceSelection(projectRoot: string, eligible: string[],
    result: NonNullable<Awaited<ReturnType<typeof readSharedBundle>>>, index: AssetIndex, baseline?: string) {
    const root = evidenceRoot(projectRoot);
    const {bundle, manifest} = result;
    const groups = assetIndexSampleMap(index);
    // Name a lost source definition before reporting the broader snapshot difference.
    const specs = await Promise.all(eligible.map(spec => traceSpec(spec, manifest, groups)));
    if (baseline) await compareRehearsal(root, baseline, manifest, eligible);
    if (!isDeepStrictEqual(index, {...bundle.index, generated_at: index.generated_at})) {
        throw new Error('Released asset index differs from the audited shared selection.');
    }
    assertEvidencePin(root, bundle.evidenceId);
    return {
        evidenceId: bundle.evidenceId, baseline, dataset: index.dataset, specs,
        labelSets: groups.size, images: bundle.localAssets.size
    };
}
