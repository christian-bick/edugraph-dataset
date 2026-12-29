import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { containerGenerationDockerArgs, normalizedGenerationArgs } from '../lib/container-generation.ts';
import {GENERATION_CLI_OPTIONS, getCliOption, parseCliArgs} from '../lib/cli.ts';
import {evidenceRoot} from '../lib/evidence-pool.ts';
import {activeEvidenceId} from '../lib/evidence-store.ts';
import {generateSharedEvidence} from '../lib/evidence-generation.ts';
import {datasetDirForSpec, datasetOutDir} from '../lib/dataset-paths.ts';
import {
    DATASET_MANIFEST_SCHEMA_VERSION,
    assertDatasetManifestUpgradeScope,
    readDatasetManifest
} from '../lib/dataset-manifest.ts';
import {DEPENDENCY_PLANNER_EPOCH, DEPENDENCY_GRAPH_SCHEMA_VERSION, TYPE_FILE_IMAGE_COUNTER} from '../lib/dependency-planner.ts';
import {assertDevelopmentGraphReusable, inspectDevelopmentInputObservation} from '../lib/development-observation.ts';
import {CANONICAL_RENDERER_ID} from '../lib/render-environment.ts';

const __filename = fileURLToPath(import.meta.url);
const projectRoot = resolve(dirname(__filename), '..', '..');

function npmCacheDir(): string {
    const configured = process.env.npm_config_cache?.trim();
    if (configured) return resolve(configured);
    const command = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    const result = spawnSync(command, ['config', 'get', 'cache'], { encoding: 'utf-8' });
    const discovered = result.status === 0 ? result.stdout.trim() : '';
    return discovered && discovered !== 'undefined' ? resolve(discovered) : resolve(homedir(), '.npm');
}

async function main(): Promise<void> {
    const generationArgs = normalizedGenerationArgs(process.argv.slice(2), process.env);
    const packageLockPath = resolve(projectRoot, 'package-lock.json');
    if (!existsSync(packageLockPath)) throw new Error(`Missing package lock: ${packageLockPath}`);
    const cacheDir = npmCacheDir();
    mkdirSync(cacheDir, { recursive: true });
    const containerName = `edugraph-generation-${process.pid}`;
    const specName = getCliOption(generationArgs, 'spec');

    const shared = activeEvidenceId(evidenceRoot(projectRoot));
    if (shared && specName) {
        const parsed = parseCliArgs(generationArgs, GENERATION_CLI_OPTIONS);
        if (await generateSharedEvidence(projectRoot, parsed, specName, false)) return;
    }

    if (!shared && specName
        && !generationArgs.includes('--rebuild-graph')
        && !generationArgs.includes('--reset-graph')) {
        const outDir = datasetOutDir(projectRoot, datasetDirForSpec(specName));
        // Generation republishes the execution log, so it does not need the previous one intact.
        const manifest = readDatasetManifest(outDir, {requireExecutionLog: false});
        const scoped = Boolean(getCliOption(generationArgs, 'generator') || getCliOption(generationArgs, 'view'));
        const trainingOnly = generationArgs.includes('--training-only');
        const affectedOnly = generationArgs.includes('--affected');
        assertDatasetManifestUpgradeScope(manifest, !scoped && !affectedOnly && !trainingOnly);
        if (manifest?.schema_version === DATASET_MANIFEST_SCHEMA_VERSION
            && manifest.planner_epoch === DEPENDENCY_PLANNER_EPOCH
            && manifest.dependency_graph?.schema_version === DEPENDENCY_GRAPH_SCHEMA_VERSION
            && manifest.dependency_graph.planner_epoch === DEPENDENCY_PLANNER_EPOCH
            && manifest.dependency_graph.complete === true
            && manifest.dependency_graph.matching_index?.generation_plans_by_target !== undefined
            && manifest.complete === true
            && manifest.spec === specName) {
            const observation = inspectDevelopmentInputObservation({
                projectRoot,
                specName,
                previous: manifest.development_observation,
                previousMachinery: manifest.pipeline_machinery,
                rendererEnvironment: CANONICAL_RENDERER_ID
            });
            assertDevelopmentGraphReusable(observation);
            if (observation.clean && affectedOnly && !scoped && !trainingOnly) {
                console.log(
                    `Development delta: clean (${observation.reason}); canonical container startup skipped.`
                );
                console.log(`[Work counters] ${JSON.stringify({
                    'dataset.development_candidate_files': observation.candidate_files,
                    'dataset.development_relevant_files_checked': observation.relevant_files_checked,
                    [TYPE_FILE_IMAGE_COUNTER]: 0
                })}`);
                return;
            }
            console.log(`Development delta requires canonical graph planning: ${observation.reason}.`);
        }
    }

    const args = containerGenerationDockerArgs({
        containerName,
        projectRoot,
        npmCacheDir: cacheDir,
        packageLock: readFileSync(packageLockPath, 'utf-8'),
        generationArgs,
        evidencePin: shared ?? undefined,
        hostUid: process.platform === 'win32' ? undefined : process.getuid?.(),
        hostGid: process.platform === 'win32' ? undefined : process.getgid?.()
    });

    console.log('Starting canonical container generation...');
    const child = spawn('docker', args, { cwd: projectRoot, stdio: 'inherit' });
    const stopContainer = () => {
        spawnSync('docker', ['stop', '--time', '5', containerName], { cwd: projectRoot, stdio: 'ignore' });
    };
    process.once('SIGINT', stopContainer);
    process.once('SIGTERM', stopContainer);
    const exitCode = await new Promise<number>((resolveExit, reject) => {
        child.once('error', reject);
        child.once('exit', code => resolveExit(code ?? 1));
    });
    process.removeListener('SIGINT', stopContainer);
    process.removeListener('SIGTERM', stopContainer);
    if (exitCode !== 0) throw new Error(`Canonical generation container exited with code ${exitCode}.`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
