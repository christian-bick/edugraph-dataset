import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {type ContentDigest, digestContent} from './content-identity.ts';
import type {MetadataRow} from './dataset-metadata.ts';
import {datasetDirForSpec, vqaCacheDir} from './dataset-paths.ts';
import {assertEvidencePin, evidenceRoot, withEvidenceWriter} from './evidence-store.ts';
import type {SampleSplit} from './generation.ts';
import {readSampleReplayRecord} from './sample-replay.ts';
import {createVqaValidationContextResolver, type VqaCacheEntry, VqaCacheManager} from './vqa-cache.ts';
import {auditVqaCache, type ExpectedVqaCacheRecord} from './vqa-cache-audit.ts';
import {evaluateSampleVqa, resolveViewChecklistPaths} from './vqa-evaluator.ts';
import {validationPolicyInputHash, vqaSystemInstructionPath} from './vqa-policy.ts';
import {shouldEvaluateVqa} from './vqa-review.ts';

export interface EvidenceQaInput {
    row: MetadataRow;
    image: ContentDigest;
    split: SampleSplit;
}

export interface EvidenceQaReference extends ExpectedVqaCacheRecord {
    spec: string;
}

type Candidate = EvidenceQaInput & {qaKey: string};

/** Report-only mode may display QA findings, but must never hide invalid inputs or stale projections. */
export class EvidenceQaFinding extends Error {}

export interface EvidenceQaOptions {
    projectRoot: string;
    /** Live validation of an active pool must still own its input pin when saving. */
    evidenceId?: string;
    samples: readonly Candidate[];
    /** A consumer with no physical draws must also have no unaccounted local reviews. */
    consumers?: readonly string[];
    /** Previously audited records retained for rollback, never eligible for new requests. */
    historical: readonly EvidenceQaReference[];
    imagePath: (hash: string) => string;
    live?: boolean;
    concurrency?: number;
    force?: boolean;
    retryFailed?: boolean;
    logPrompt?: boolean;
    selected?: (sample: Candidate) => boolean;
}

/** Mirror the manifest's per-image VQA dependencies without reinterpreting consumer labels. */
function resolveQaInputs(projectRoot: string, samples: readonly EvidenceQaInput[]) {
    const views = resolve(projectRoot, 'src', 'visuals', 'views');
    readFileSync(vqaSystemInstructionPath(projectRoot));
    const resolver = createVqaValidationContextResolver(undefined, validationPolicyInputHash(projectRoot));
    const checklists = new Map<string, {paths: string[]; contents: {global: string; view: string}}>();
    return samples.map(({row, image}) => {
        if (!row.labels?.length) throw new Error(`Missing VQA labels for ${row.sample_key}.`);
        let checklist = checklists.get(row.view);
        if (!checklist) {
            const paths = resolveViewChecklistPaths(views, row.view);
            const [global, view] = paths.map(path => readFileSync(path, 'utf8'));
            checklist = {paths, contents: {global, view}};
            checklists.set(row.view, checklist);
        }
        const {paths, contents} = checklist;
        const validationContext = resolver.resolve(image.sha256, paths, row.labels, [contents.global, contents.view]);
        return {validationContext, checklistPaths: paths, checklistContents: contents, labels: row.labels};
    });
}

export async function evidenceQaKeys(projectRoot: string, samples: readonly EvidenceQaInput[]): Promise<string[]> {
    return resolveQaInputs(projectRoot, samples).map(input => input.validationContext.validationCacheKey);
}

function expectedByOwner({samples, historical, consumers = []}: EvidenceQaOptions) {
    // The reserved namespace can contain orphaned records even before a first shared draw.
    const groups = new Map<string, ExpectedVqaCacheRecord[]>(['shared', ...consumers].map(spec => [spec, []]));
    const add = ({spec, ...reference}: EvidenceQaReference) => {
        for (const part of [spec, reference.moduleName]) {
            if (!part || /[\\/:]/.test(part)) throw new Error(`Invalid VQA cache path component: ${part}`);
        }
        const group = groups.get(spec) ?? [];
        group.push(reference);
        groups.set(spec, group);
    };
    for (const {row, qaKey} of samples) {
        add({spec: row.spec, moduleName: row.generator, sampleKey: row.sample_key, validationCacheKey: qaKey});
    }
    historical.forEach(add);
    return groups;
}

/** Always reject corrupt or unrelated records. A scoped live run checks its selected verdicts separately. */
function auditOwners(projectRoot: string, groups: ReturnType<typeof expectedByOwner>, allowPending: boolean) {
    const issues: string[] = [];
    for (const [spec, references] of groups) {
        const result = auditVqaCache(vqaCacheDir(projectRoot, datasetDirForSpec(spec)), references);
        for (const {kind, message} of result.issues) {
            if (allowPending && (kind === 'missing' || kind === 'failing')) continue;
            issues.push(`${spec} (${kind}): ${message}`);
        }
    }
    if (issues.length) throw new EvidenceQaFinding(`Shared VQA audit failed with ${issues.length} issue(s).\n${issues.slice(0, 10).join('\n')}`);
}

/** Resolve by physical owner and module. Each invocation gets its own view of the cache. */
export function evidenceReviewCaches(projectRoot: string, evidenceId?: string) {
    const root = evidenceRoot(projectRoot);
    // The evaluator checkpoints each stage with set() before the final sorted save().
    // Hold the writer lock only during local writes, never while awaiting a provider.
    const publish = (write: () => void) => evidenceId ? withEvidenceWriter(root, evidenceId, write) : write();
    class ReviewCache extends VqaCacheManager {
        override set(entry: VqaCacheEntry): void {
            publish(() => super.set(entry));
        }
    }
    const managers = new Map<string, VqaCacheManager>();
    const managerFor = (generator: string, spec: string) => {
        const key = JSON.stringify([spec, generator]);
        let manager = managers.get(key);
        if (!manager) {
            manager = new ReviewCache(resolve(projectRoot, 'cache', 'vqa-validation'), datasetDirForSpec(spec), generator);
            managers.set(key, manager);
        }
        return manager;
    };
    return {managerFor, publish};
}

async function evaluateMissing(options: EvidenceQaOptions, inputs: ReturnType<typeof resolveQaInputs>) {
    const {projectRoot, force, retryFailed, logPrompt, evidenceId} = options;
    const root = evidenceRoot(projectRoot);
    const {managerFor, publish} = evidenceReviewCaches(projectRoot, evidenceId);
    const concurrency = logPrompt ? 1 : options.concurrency ?? 3;
    if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error('Expected positive VQA concurrency.');
    const dirty = new Set<VqaCacheManager>();
    const jobs = new Map<string, () => Promise<void>>();
    for (const ref of options.historical) {
        if (!managerFor(ref.moduleName, ref.spec).get(ref.validationCacheKey)?.evaluation.pass) {
            throw new EvidenceQaFinding(`Historical VQA entry missing or failing: ${ref.spec}:${ref.sampleKey}.`);
        }
    }
    const selected = new Map<string, Candidate>();
    for (const [index, sample] of options.samples.entries()) {
        if (options.selected && !options.selected(sample)) continue;
        const {row, image, qaKey} = sample;
        // Recompute the input key for every row, then consult each selected judgment once.
        const jobKey = JSON.stringify([row.spec, row.generator, qaKey]);
        if (selected.has(jobKey)) continue;
        selected.set(jobKey, sample);
        const cacheManager = managerFor(row.generator, row.spec);
        if (!shouldEvaluateVqa(cacheManager.get(qaKey), {force, retryFailed})) continue;
        const {recordedPlan, replay} = readSampleReplayRecord(row.sample_key, row);
        jobs.set(jobKey, async () => {
            const imagePath = options.imagePath(image.sha256);
            const imageBuffer = readFileSync(imagePath);
            const digest = digestContent(imageBuffer);
            if (digest.sha256 !== image.sha256 || digest.bytes !== image.bytes) {
                throw new Error(`Image integrity mismatch for ${row.sample_key}.`);
            }
            const before = cacheManager.get(qaKey);
            try {
                const result = await evaluateSampleVqa({
                    ...inputs[index], cacheManager, force, retryFailed, logPrompt,
                    imagePath, imageBuffer, imageSha256: image.sha256,
                    sampleKey: row.sample_key, targetId: row.target_id, generatorId: row.generator,
                    viewId: row.view, modeName: row.mode, instanceIdx: row.instance,
                    attempt: replay.attempt, seed: replay.seed, fileName: row.file_name,
                    generationPlan: recordedPlan, generationReplay: replay
                });
                if (!result) throw new Error(`VQA unavailable for ${row.sample_key}. Check GEMINI_API_KEY.`);
            } finally {
                if (before !== cacheManager.get(qaKey)) dirty.add(cacheManager);
            }
        });
    }

    // Wait for in-flight requests before saving, including resumable LOW judgments.
    const queue = jobs.values();
    const errors: unknown[] = [];
    await Promise.all(Array.from({length: Math.min(concurrency, jobs.size)}, async () => {
        for (const run of queue) {
            try {
                if (evidenceId) assertEvidencePin(root, evidenceId);
                await run();
            } catch (error) {
                errors.push(error);
            }
        }
    }));
    if (dirty.size) publish(() => { for (const manager of dirty) manager.save(); });
    else if (evidenceId) assertEvidencePin(root, evidenceId);
    if (errors.length) throw new EvidenceQaFinding(`Shared VQA request errors: ${errors.join('\n')}`, {cause: errors});
    if (options.selected) {
        const failed = [...selected.values()].filter(({row, qaKey}) => !managerFor(row.generator, row.spec).get(qaKey)?.evaluation.pass);
        if (failed.length) throw new EvidenceQaFinding(`Selected VQA judgments missing or failing: ${failed.length}.`);
    }
}

/** Verify the complete physical inventory. Reading a consumer alias never creates a cache entry. */
export async function verifyEvidenceQa(options: EvidenceQaOptions): Promise<void> {
    const {projectRoot, samples, live = false} = options;
    if (!samples.length) throw new Error('No physical samples for shared VQA.');
    const inputs = resolveQaInputs(projectRoot, samples);
    for (const [index, sample] of samples.entries()) {
        if (inputs[index].validationContext.validationCacheKey !== sample.qaKey) {
            throw new Error(`Stale shared VQA reference for ${sample.row.sample_key}. Rebuild the evidence plan.`);
        }
    }
    const groups = expectedByOwner(options);
    auditOwners(projectRoot, groups, live);
    if (live) {
        await evaluateMissing(options, inputs);
        auditOwners(projectRoot, groups, !!options.selected);
    }
}
