import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import type {ParsedCliArgs} from './cli.ts';
import {digestIdentity} from './content-identity.ts';
import {moduleFilterMatches} from './dataset-manifest.ts';
import {datasetDirForSpec, vqaCacheDir} from './dataset-paths.ts';
import {loadEvidenceCatalog} from './evidence-catalog.ts';
import {type EvidenceJob, planEvidenceJobs} from './evidence-graph.ts';
import {
    bindEvidence, type EvidenceManifest, type PoolSample, evidenceQaReference, historicalReviews, planEvidenceDelta
} from './evidence-manifest.ts';
import {currentEvidence, evidenceRoot, inspectPhysicalEvidence} from './evidence-pool.ts';
import {evidenceQaKeys} from './evidence-qa.ts';
import {regenerateLockedEvidence} from './evidence-rebuild.ts';
import {renderMissingEvidence} from './evidence-render.ts';
import {
    assertEvidencePin, evidenceRead, publishEvidenceStore, putEvidenceImage, readEvidenceId, readReleasePin
} from './evidence-store.ts';
import {findLeafModules} from './module-resolver.ts';
import {listSpecModules, listUnionSpecs} from './spec-catalog.ts';

// A draft may be replaced before anyone requested QA. Only actual records belong
// in the rollback inventory. Previously archived references always remain required.
function archiveReviews(projectRoot: string, before: EvidenceManifest, samples: PoolSample[]) {
    const root = process.env.EDUGRAPH_CONTAINER_GENERATION === '1' ? '/host-workspace' : projectRoot;
    const cached = new Map<string, Map<string, boolean>>();
    const retired = historicalReviews(before.samples.map(evidenceQaReference), samples).filter(ref => {
        const path = resolve(vqaCacheDir(root, datasetDirForSpec(ref.spec)), ref.moduleName + '.jsonl');
        let keys = cached.get(path);
        if (!keys) {
            const lines = existsSync(path) ? readFileSync(path, 'utf8').split(/\r?\n/).filter(Boolean) : [];
            keys = new Map(lines.map(line => {
                const record = JSON.parse(line);
                return [record.validation_cache_key, record.evaluation?.pass === true];
            }));
            cached.set(path, keys);
        }
        if (keys.get(ref.validationCacheKey) === false) {
            throw new Error(`Cannot archive a failed or incomplete review for ${ref.sampleKey}. Resolve the active review before replacing its evidence.`);
        }
        return keys.has(ref.validationCacheKey);
    });
    return historicalReviews([...before.historical, ...retired], samples);
}

function assertScope(projectRoot: string, args: ParsedCliArgs, work: EvidenceJob[], spec: string) {
    for (const [option, folder] of [['generator', 'src/generators'], ['view', 'src/visuals/views']] as const) {
        const filter = args.value(option);
        if (!filter) continue;
        const ids = new Set(findLeafModules(resolve(projectRoot, folder))
            .filter(m => moduleFilterMatches(filter, m.id, m.relativePath)).map(m => m.id));
        if (!ids.size) throw new Error(`Unknown ${option}: ${filter}`);
        if (work.some(job => !ids.has(job.path[option]))) throw new Error(`Missing work outside --${option}=${filter}. Run unscoped generation.`);
    }
    if (!args.value('generator') && !args.value('view')) return;
    const sibling = work.find(job => !job.path.consumers.some(c => c.spec === spec));
    if (sibling) throw new Error(`Out-of-scope work in ${sibling.path.consumers[0].spec}. Generate the complete shared selection first.`);
}

/** Both processes resolve one input. An empty store under reconstruction is distinct from a legacy project. */
export function generationSource(projectRoot: string, args: ParsedCliArgs, expected?: string) {
    const verify = (pin: string) => {
        if (expected !== undefined && expected !== pin) {
            throw new Error('Shared evidence snapshot changed since host planning. Retry generation.');
        }
    };
    if (args.flag('from-lock')) {
        if (args.flag('affected') || args.flag('reset-graph') || args.flag('training-only')
            || args.value('generator') || args.value('view')) {
            throw new Error('--from-lock requires a full generation without scopes, --affected, --training-only or --reset-graph.');
        }
        if (evidenceRead(() => readEvidenceId(evidenceRoot(projectRoot)))) {
            throw new Error('--from-lock requires a clean checkout without an active snapshot. Use incremental generation.');
        }
        const releasePin = evidenceRead(() => readReleasePin(projectRoot));
        const pin = 'from-lock:' + releasePin;
        verify(pin);
        return {kind: 'reconstruct', pin, releasePin} as const;
    }
    const snapshot = currentEvidence(projectRoot);
    verify(snapshot?.id ?? 'legacy');
    return snapshot ? {kind: 'shared', pin: snapshot.id, snapshot} as const : {kind: 'legacy', pin: 'legacy'} as const;
}

/** The host may publish a no-op or binding-only change. The container always rechecks
 * the host pin before invoking the same planner or the locked recovery renderer. */
export async function routeEvidenceGeneration(projectRoot: string, args: ParsedCliArgs, spec: string,
    hostPin?: string) {
    const source = generationSource(projectRoot, args, hostPin);
    if (source.kind === 'legacy') return source;
    const container = hostPin !== undefined;
    if (source.kind === 'reconstruct') {
        if (container) await regenerateLockedEvidence(projectRoot, args, spec, source.releasePin);
        else return {kind: 'render', pin: source.pin} as const;
    } else if (!await generateSharedEvidence(projectRoot, args, spec, container, source.snapshot)) {
        return {kind: 'render', pin: source.pin} as const;
    }
    return {kind: 'complete'} as const;
}

export async function planSharedGeneration(projectRoot: string, args: ParsedCliArgs, spec: string,
    snapshot = currentEvidence(projectRoot)) {
    if (!snapshot) throw new Error('Missing evidence snapshot. Restore the pinned artifact before generation.');
    if (args.flag('reset-graph')) throw new Error('Cannot reset an adopted pool. Restore a verified pin or rebuild the graph.');
    const concurrency = Number(args.value('concurrency') ?? 8);
    if (!Number.isSafeInteger(concurrency) || concurrency < 1) throw new Error('Expected positive integer concurrency.');
    const before = snapshot.manifest;
    const available = new Set(listSpecModules());
    const names = new Set([...before.specs.filter(s => available.has(s)), ...await listUnionSpecs(), spec]);
    const specs = await loadEvidenceCatalog([...names]);
    const jobs = await planEvidenceJobs(projectRoot, specs, before.paths);
    const trainingOnly = args.flag('training-only');
    const delta = planEvidenceDelta(jobs, before, trainingOnly);
    assertScope(projectRoot, args, delta.work, spec);
    return {snapshot, specs, jobs, ...delta, trainingOnly, concurrency};
}

/** Host publishes metadata-only changes directly. Only the canonical container can create pixels. */
export async function generateSharedEvidence(
    projectRoot: string, args: ParsedCliArgs, spec: string, container: boolean, source = currentEvidence(projectRoot)
): Promise<boolean> {
    const {snapshot, specs, jobs, retained, work, validationOnlyPlans, trainingOnly, concurrency} =
        await planSharedGeneration(projectRoot, args, spec, source);
    const before = snapshot.manifest;
    if (work.length && !container) {
        console.log(`Shared plan needs ${work.length} physical path(s). Starting canonical renderer.`);
        return false;
    }
    const root = evidenceRoot(projectRoot);
    const samples = [...retained];
    if (work.length) {
        mkdirSync(root, {recursive: true});
        const stagingDir = mkdtempSync(resolve(root, 'render-'));
        try {
            const output = await renderMissingEvidence({
                tuples: work.map(job => job.tuple), retained, validationOnlyPlans, trainingOnly, concurrency, stagingDir, projectRoot
            });
            const owners = new Map(work.map(j => [
                JSON.stringify([j.tuple.target.id, j.tuple.generatorId, j.tuple.viewId]), j.pin.spec
            ]));
            for (const {row, split, imagePath} of output) {
                const owner = (id: string) => owners.get(JSON.stringify([id, row.generator, row.view]))!;
                samples.push({row: {...row, spec: owner(row.target_id),
                    target_associations: row.target_associations?.map(link => ({...link, spec: owner(link.target_id)}))},
                    split, image: putEvidenceImage(root, imagePath), qaKey: ''});
            }
        } finally {
            rmSync(stagingDir, {recursive: true, force: true});
        }
    }
    const qa = await evidenceQaKeys(projectRoot, samples);
    const refreshed = samples.map((sample, index) => ({...sample, qaKey: qa[index]}));
    const historical = archiveReviews(projectRoot, before, refreshed);
    const next: EvidenceManifest = {...before, specs: specs.map(s => s.spec), samples: refreshed, historical,
        paths: bindEvidence(jobs, refreshed)};
    const changes = refreshed.filter((s, i) => s.qaKey !== samples[i].qaKey).length;
    const total = samples.length - retained.length;
    const unchanged = digestIdentity(next) === snapshot.id;
    const result = inspectPhysicalEvidence(root, refreshed);
    if (unchanged) assertEvidencePin(root, snapshot.id);
    const pin = unchanged ? snapshot.id : publishEvidenceStore(root, snapshot.id, next).id;
    console.log(JSON.stringify({pin, unchanged, ...result, retained: retained.length, rendered: total, qaInputsChanged: changes,
        liveReviews: 0, paths: jobs.length, shared: jobs.filter(j => j.path.consumers.length > 1).length}));
    return true;
}
