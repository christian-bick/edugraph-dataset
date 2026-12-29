import 'dotenv/config';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
    loadGeneratorCatalog,
    loadViewCatalog,
    diagnoseTargetMatches,
    generateTargetSamples,
    buildProblem,
    buildRenderPayload,
    sanitizeFilePart
} from '../lib/generation.ts';
import { loadMatchingTargets } from '../lib/spec-validator.ts';
import { shortenLabel } from '../lib/utils.ts';
import { renderTasks, RenderTask } from '../lib/render.ts';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import { evaluateSampleVqa } from '../lib/vqa-evaluator.ts';
import { CANONICAL_RENDERER_ID, currentRendererEnvironment } from '../lib/render-environment.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');

/**
 * Inspect current targets, including unpublished ones, without consulting the
 * generated store or assigning a debug draw to the dataset review cache.
 */
async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npm run test:target --',
        values: ['spec', 'target'],
        flags: ['raw', 'render', 'validate']
    });
    const targetId = getCliOption(args, 'target');
    const specName = getCliOption(args, 'spec');
    const shouldRender = args.flag('render') || process.env.npm_config_render !== undefined;
    const shouldValidate = args.flag('validate') || process.env.npm_config_validate !== undefined;
    const raw = args.flag('raw');

    if (!targetId || !specName) {
        console.error('Usage: npm run test:target -- --target=<target.id> --spec=<spec_module> [--raw] [--render] [--validate]');
        console.error('Example: npm run test:target -- --target=1.NBT.B.3-place-value-comparison --spec=ccss');
        process.exit(1);
    }

    const [targets, generatorCatalog, viewCatalog] = await Promise.all([
        loadMatchingTargets(specName, { raw }),
        loadGeneratorCatalog(),
        loadViewCatalog()
    ]);

    let target = targets.find(t => t.id === targetId);
    if (!target) {
        const prefixMatches = targets.filter(t => t.id.startsWith(`${targetId}~`) || t.id.startsWith(targetId));
        if (prefixMatches.length === 1) {
            target = prefixMatches[0];
            console.log(`ℹ️ Resolved target prefix "${targetId}" to "${target.id}"`);
        } else if (prefixMatches.length > 1) {
            console.error(`Target "${targetId}" is ambiguous. Matching targets:`);
            for (const candidate of prefixMatches.slice(0, 10)) {
                console.error(`  - ${candidate.id}`);
            }
            process.exit(1);
        } else {
            console.error(`Target "${targetId}" not found in spec module "${specName}".`);
            const candidates = targets.filter(t => t.id.includes(targetId)).slice(0, 10);
            if (candidates.length > 0) {
                console.error(`Did you mean: ${candidates.map(t => t.id).join(', ')}`);
            }
            process.exit(1);
        }
    }

    const targetMode = raw ? 'raw source definitions' : 'production-normalized';
    console.log(`--- Target ${target.id} [spec: ${specName}; ${targetMode}] ---`);
    console.log(`Labels: ${target.labels.map(shortenLabel).join(', ')}\n`);

    // 1. Matching
    const { tuples, rejections } = diagnoseTargetMatches([target], generatorCatalog, viewCatalog);
    if (tuples.length === 0) {
        console.log(`❌ No (generator, view) tuple matches this target.`);
    } else {
        console.log(`Matched tuples (${tuples.length}):`);
        for (const tuple of tuples) {
            console.log(`  ✅ ${tuple.generatorId} × ${tuple.viewId}`);
        }
    }
    if (rejections.length > 0) {
        console.log(`\nRejected type-compatible pairs (${rejections.length}):`);
        for (const rejection of rejections) {
            const label = rejection.verdict.label ? shortenLabel(rejection.verdict.label) : '';
            console.log(`  ❌ ${rejection.generatorId} × ${rejection.viewId}: ${rejection.verdict.reason}${label ? ` (${label})` : ''}`);
        }
    }

    // 2. Fresh examples have no cross-target reservations or review history.
    const samples = generateTargetSamples(target, generatorCatalog, viewCatalog);
    if (samples.length === 0) {
        console.log('\nNo samples to generate.');
        return;
    }

    console.log(`\nFresh debug samples (${samples.length}):`);
    for (const sample of samples) {
        console.log(`\n  ${sample.sampleKey}`);
        console.log(`    file:        ${sample.fileName}`);
        console.log(`    seed:        ${sample.seed} (attempt ${sample.attempt})`);
        if (sample.error) {
            console.log(`    ⚠️ generator error: ${sample.error}`);
            continue;
        }
        if (!sample.stub) {
            console.log(`    ⚠️ no stub after retries`);
            continue;
        }
        console.log(`    fingerprint: ${sample.fingerprint}`);
        console.log(`    data:        ${JSON.stringify(sample.stub.data)}`);
    }
    console.log('\nDebug draws do not establish coverage. Use test:sample to inspect a recorded physical draw.');

    // 3. Optional rendering
    if (shouldRender) {
        const viewPathMap: Record<string, string> = {};
        for (const view of viewCatalog) {
            viewPathMap[view.viewId] = view.module.relativePath;
        }
        const tasks: RenderTask[] = [];
        const validableSamples: Array<{
            sample: typeof samples[number];
            renderFileName: string;
            labels: string[];
        }> = [];
        for (const sample of samples) {
            if (!sample.stub) continue;
            const generatorEntry = generatorCatalog.find(g => g.generatorId === sample.identity.generatorId)!;
            const problem = buildProblem({
                stub: sample.stub,
                type: generatorEntry.generator.type,
                labels: sample.labels!
            });
            // Train and validation samples intentionally share their canonical
            // dataset filename. Qualify debug renders by split so they cannot
            // overwrite each other in this single target-test directory.
            const renderFileName = `${sample.identity.split}-${sample.fileName}`;
            tasks.push({
                fileName: renderFileName,
                viewId: sample.identity.viewId,
                payload: buildRenderPayload({
                    problem,
                    viewId: sample.identity.viewId,
                    targetLabels: [...target.labels],
                    mode: sample.identity.mode,
                    seed: sample.seed,
                    preparedView: sample.preparedView!
                })
            });
            validableSamples.push({sample, renderFileName, labels: problem.labels});
        }
        const outDir = resolve(PROJECT_ROOT, 'out', 'target-test', sanitizeFilePart(target.id));
        const written = await renderTasks(tasks, outDir, viewPathMap);
        console.log(`\n🖼️ Rendered ${written.length} images to ${outDir}`);

        if (shouldValidate) {
            const apiKey = process.env.GEMINI_API_KEY;
            if (!apiKey) {
                console.log(`\nℹ️ GEMINI_API_KEY not set — skipping live VQA validation.`);
            } else if (currentRendererEnvironment() !== CANONICAL_RENDERER_ID) {
                throw new Error(
                    'Live diagnostic QA requires canonical container images. ' +
                    'Regenerate the relevant dataset scope with npm run generate:dataset and run validate:dataset.'
                );
            } else {
                console.log(`\n🤖 Running diagnostic VQA without reading or updating the dataset cache...`);
                for (const {sample, renderFileName, labels} of validableSamples) {
                    const imagePath = resolve(outDir, renderFileName);
                    const vqaResult = await evaluateSampleVqa({
                        imagePath,
                        sampleKey: sample.sampleKey,
                        targetId: target.id,
                        generatorId: sample.identity.generatorId,
                        viewId: sample.identity.viewId,
                        modeName: sample.identity.mode,
                        instanceIdx: sample.identity.instanceIdx,
                        attempt: sample.attempt,
                        seed: sample.seed,
                        generationPlan: sample.plan,
                        generationReplay: sample.replay!,
                        fileName: sample.fileName,
                        labels,
                        apiKey
                    });
                    if (vqaResult && vqaResult.isLiveEvaluated) {
                        const status = vqaResult.entry.evaluation.pass ? '✅ PASS' : `❌ FAIL: ${vqaResult.entry.evaluation.reasoning}`;
                        console.log(`  - ${sample.sampleKey}: ${status}`);
                    }
                }
            }
        }
    } else {
        console.log(`\nTip: add --render (with the vite dev server running) to render these samples to out/target-test/.`);
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
