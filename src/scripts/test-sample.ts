import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
    generateSampleByKey,
    parseSampleKey,
    loadViewCatalog,
    loadGeneratorCatalog,
    computeSampleFilename,
    computeContentFingerprint,
    buildProblem,
    buildRenderPayload
} from '../lib/generation.ts';
import { renderTasks } from '../lib/render.ts';
import { computeImageSha256 } from '../lib/vqa-cache.ts';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import { datasetDirForSpec } from '../lib/dataset-paths.ts';
import {resolveEvidenceReplay} from '../lib/evidence-replay.ts';
import {evidenceReviewCaches} from '../lib/evidence-qa.ts';
import {selectSampleReplay} from '../lib/sample-replay.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');

/**
 * Replays one exact sample draw from its sample key, renders it to
 * out/retest/ and compares the result against the committed VQA cache.
 * This is the fix-verification loop for failed validations: after changing a
 * generator or view, rerun the failing sample alone instead of regenerating
 * the whole dataset.
 */
async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npm run test:sample --',
        values: ['spec', 'sample', 'sample-key', 'key', 'attempt'],
        flags: ['no-render', 'no-validate']
    });
    const requestedKey = getCliOption(args, 'sample') || getCliOption(args, 'sample-key') || getCliOption(args, 'key');
    const attemptArg = getCliOption(args, 'attempt');
    const specName = getCliOption(args, 'spec');
    const skipRender = args.flag('no-render') || process.env.npm_config_no_render !== undefined;
    const shouldValidate = !args.flag('no-validate') && process.env.npm_config_no_validate === undefined;

    if (!requestedKey || !specName) {
        console.error('Usage: npm run test:sample -- --sample="<sample_key>" [--attempt=<n>] --spec=<spec_module> [--no-render] [--no-validate]');
        console.error('Example: npm run test:sample -- --sample="1.NBT.B.3-place-value-comparison~d14c2ba1#comparison#numbers-place-value-comparison#train#solution#inst:0" --spec=ccss');
        process.exit(1);
    }

    const {sample, physicalTarget} = await resolveEvidenceReplay(PROJECT_ROOT, specName, requestedKey);
    const sampleKey = sample.row.sample_key;
    const identity = parseSampleKey(sampleKey);
    const cacheManager = evidenceReviewCaches(PROJECT_ROOT).managerFor(identity.generatorId, sample.row.spec);
    const cachedByIdentity = cacheManager.get(sample.qaKey);
    const metadata = attemptArg === undefined ? sample.row : undefined;
    const selected = selectSampleReplay({sampleKey, attempt: attemptArg === undefined ? undefined : Number(attemptArg),
        metadata, cached: cachedByIdentity});
    const {attempt} = selected;

    console.log(`--- Retesting sample ---`);
    if (requestedKey !== sampleKey) console.log(`Requested key: ${requestedKey}`);
    console.log(`Sample key: ${sampleKey}`);
    console.log(`Attempt:    ${attempt} (${selected.source === 'fresh' ? 'explicit fresh draw' : `recorded ${selected.source} recipe`})`);

    const {target, targetLabels, seed, stub, preparedView, replay, labels} = await generateSampleByKey({
        sampleKey, attempt, specName, physicalTarget,
        recordedPlan: selected.recordedPlan, replay: selected.replay
    });
    if (replay.sampleKey !== sampleKey) console.log(`Draw origin: ${replay.sampleKey}`);

    console.log(`Seed:       ${seed}`);
    console.log(`Target:     ${target.id}`);
    console.log(`Target labels: ${targetLabels.map(l => l.split('/').pop()).join(', ')}`);

    if (!stub) {
        console.log(`\n⚠️ Generator returned null for this seed — with this attempt the pipeline would have retried.`);
        return;
    }

    console.log(`\nGenerated stub:`);
    console.log(JSON.stringify({ data: stub.data, resolved_labels: stub.labels }, null, 2));
    console.log(`Content fingerprint: ${computeContentFingerprint(stub.data)}`);

    if (skipRender) return;

    const generatorCatalog = await loadGeneratorCatalog();
    const viewCatalog = await loadViewCatalog();
    const generatorEntry = generatorCatalog.find(g => g.generatorId === identity.generatorId)!;
    const problem = buildProblem({
        stub,
        type: generatorEntry.generator.type,
        labels
    });
    const viewPathMap: Record<string, string> = {};
    for (const view of viewCatalog) {
        viewPathMap[view.viewId] = view.module.relativePath;
    }

    const fileName = computeSampleFilename(identity);
    const outDir = resolve(PROJECT_ROOT, 'out', 'retest');
    const [imagePath] = await renderTasks([
        {
            fileName,
            viewId: identity.viewId,
            payload: buildRenderPayload({
                problem,
                viewId: identity.viewId,
                targetLabels,
                mode: identity.mode,
                seed,
                preparedView
            })
        }
    ], outDir, viewPathMap);

    console.log(`\n🖼️ Rendered: ${imagePath}`);

    // Compare against the committed VQA cache
    const imageSha256 = computeImageSha256(imagePath);
    console.log(`Image sha256: ${imageSha256}`);

    if (cachedByIdentity) {
        console.log(`\nCached entry: image ${cachedByIdentity.image_sha256.slice(0, 12)}…, attempt ${cachedByIdentity.attempt}, pass=${cachedByIdentity.evaluation.pass}`);
        if (cachedByIdentity.evaluation.reasoning) {
            console.log(`Cached reasoning: ${cachedByIdentity.evaluation.reasoning}`);
        }
        if (cachedByIdentity.attempt !== attempt) {
            console.log(`\n🔀 Note: the pipeline recorded attempt ${cachedByIdentity.attempt} for this sample (you replayed attempt ${attempt}).`);
        }

        if (cachedByIdentity.image_sha256 === imageSha256) {
            console.log(`\n✅ Image is byte-identical to the cached render — the validation cache entry still applies.`);
        } else {
            console.log(`\n🆕 Image differs from the cached render — your change affected this sample.`);
        }
    } else {
        console.log(`\nℹ️ No cache entry with this sample key in cache/vqa-validation/${datasetDirForSpec(sample.row.spec)}/${identity.generatorId}.jsonl`);
    }

    if (shouldValidate) {
        console.log('Shared replay is read-only. Run validate:dataset on the canonical pool to request visual QA.');
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
