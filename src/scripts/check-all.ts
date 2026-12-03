import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {datasetDirForSpec, datasetOutDir} from '../lib/dataset-paths.ts';
import {readDatasetSnapshot, type DatasetSnapshot} from '../lib/dataset-store.ts';
import {loadGeneratorCatalog, loadViewCatalog} from '../lib/generation.ts';
import {listSpecModules} from '../lib/spec-catalog.ts';
import {validateStandardContracts} from '../lib/standards-validation.ts';
import {runLabelDependencyAudit} from './audit-label-dependencies.ts';
import {validateSpecs} from './generator-view-spec-validation.ts';
import {runLabelCheck} from './label-check.ts';
import {runSplitIntegrityCheck} from './split-integrity-check.ts';

const PROJECT_ROOT = resolve(import.meta.dirname, '../..');

type CheckOutput = Pick<Console, 'log' | 'warn' | 'error'>;
type Check = {name: string; run: (output: CheckOutput) => boolean | Promise<boolean>};
type GeneratedDataset = {spec: string; snapshot: DatasetSnapshot};

function runNodeCheck(args: string[], output: CheckOutput): Promise<boolean> {
    return new Promise((done, reject) => {
        const child = spawn(process.execPath, args, {
            cwd: PROJECT_ROOT,
            stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stdout = '';
        let stderr = '';
        child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
        child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
        child.once('error', reject);
        child.once('close', (code, signal) => {
            if (stdout) output.log(stdout.trimEnd());
            if (stderr) output.error(stderr.trimEnd());
            if (signal) output.error(`Check process was terminated by ${signal}.`);
            done(code === 0);
        });
    });
}

async function typeCheck(output: CheckOutput): Promise<boolean> {
    const passed = await runNodeCheck(['node_modules/typescript/bin/tsc', '--noEmit'], output);
    if (passed) output.log('✅ Type check passed.');
    return passed;
}

function checkDocs(output: CheckOutput): Promise<boolean> {
    // Keep the five-second fetch deadlines on an event loop separate from catalog work.
    return runNodeCheck([
        'node_modules/vite-node/dist/cli.mjs', '-c', 'vite.node.config.js', 'src/scripts/validate-docs.ts',
    ], output);
}

async function runCheck({name, run}: Check) {
    const messages: {method: keyof CheckOutput; args: unknown[]}[] = [];
    const output: CheckOutput = {
        log: (...args) => messages.push({method: 'log', args}),
        warn: (...args) => messages.push({method: 'warn', args}),
        error: (...args) => messages.push({method: 'error', args}),
    };
    let passed = false;
    try {
        passed = await run(output);
    } catch (error) {
        output.error(error);
    }
    return {name, passed, messages};
}

async function checkStandards(specs: string[], catalogs: ReturnType<typeof loadCatalogs>, output: CheckOutput) {
    output.log(`Validating spec(s): [${specs.join(', ')}]`);
    const [generators, views] = await catalogs;
    let passed = true;
    for (const spec of specs) {
        output.log(`\nChecking spec module: "${spec}"...`);
        try {
            const result = await validateStandardContracts(spec, generators, views);
            output.log(`  Targets: ${result.stats.totalTargets} total | ${result.stats.uniqueTargets} unique | ${result.stats.deduplicatedCount} deduplicated`);
            if (result.equivalences.length > 0) {
                output.log(`  Intentional equivalences: ${result.equivalences.length}`);
                for (const eq of result.equivalences) output.log(`🔗 [${eq.targets.join(' ≡ ')}]`);
            }
            if (result.warnings.length > 0) {
                output.log(`  Warnings: ${result.warnings.length}`);
                for (const warning of result.warnings) output.warn(`⚠️ ${warning}`);
            }
            if (result.errors.length > 0) {
                output.error(`  Errors: ${result.errors.length}`);
                for (const error of result.errors) output.error(`❌ ${error}`);
                passed = false;
            } else {
                output.log(`✅ Spec "${spec}" valid.`);
            }
        } catch (error) {
            output.error(`❌ Failed to validate spec "${spec}":`, error instanceof Error ? error.message : error);
            passed = false;
        }
    }
    return passed;
}

const loadCatalogs = () => Promise.all([loadGeneratorCatalog(), loadViewCatalog()]);

async function checkDatasets(datasets: readonly GeneratedDataset[],
    run: (dataset: GeneratedDataset) => boolean | Promise<boolean>, output: CheckOutput): Promise<boolean> {
    let passed = true;
    for (const dataset of datasets) {
        try {
            if (!await run(dataset)) passed = false;
        } catch (error) {
            output.error(`❌ Failed to check dataset "${dataset.spec}":`, error);
            passed = false;
        }
    }
    return passed;
}

function generatedDatasets(specs: readonly string[]): GeneratedDataset[] {
    return specs.flatMap(spec => {
        const directory = datasetOutDir(PROJECT_ROOT, datasetDirForSpec(spec));
        if (!existsSync(directory)) return [];
        const snapshot = readDatasetSnapshot(directory);
        return snapshot.rows('train').length ? [{spec, snapshot}] : [];
    });
}

async function main() {
    const args = parseCliArgs(process.argv.slice(2), {command: 'npm run check --', values: ['spec']});
    const requestedSpec = getCliOption(args, 'spec');
    const specs = requestedSpec
        ? requestedSpec.split(',').map(value => value.trim()).filter(Boolean)
        : listSpecModules(resolve(PROJECT_ROOT, 'src', 'spec'));

    console.log('========================================');
    console.log('        RUNNING ALL REPOSITORY CHECKS   ');
    console.log('========================================');

    // Both dataset checks use the same immutable snapshot, and the annotation audit
    // reuses the model catalog warmed by standards validation.
    const catalogs = Promise.resolve().then(loadCatalogs);
    const datasets = Promise.resolve().then(() => generatedDatasets(specs));
    const checks: Check[] = [
        {name: 'TypeScript Type Check', run: typeCheck},
        {name: 'Generator & View Spec Audit', run: output => validateSpecs({}, output)},
        {name: 'Label Usage Audit', run: async output => (await runLabelCheck(PROJECT_ROOT, output)).length === 0},
        {name: 'Documentation Reference Validation', run: checkDocs},
        {name: 'Standards Spec Validation', run: output => checkStandards(specs, catalogs, output)},
        {name: 'Dataset Split Integrity', run: async output => {
            const snapshots = await datasets;
            if (snapshots.length === 0) output.log(`ℹ️ No generated dataset found for [${specs.join(', ')}] — skipping.`);
            return checkDatasets(snapshots,
                ({spec, snapshot}) => runSplitIntegrityCheck(PROJECT_ROOT, spec, output, snapshot), output);
        }},
        {name: 'Annotation Label Dependencies', run: async output => {
            const snapshots = await datasets;
            if (snapshots.length === 0) return true;
            // If catalog loading failed, the standards step reports it. The audit still
            // runs via its own model loaders (which do not load generator classes).
            await catalogs.catch(() => undefined);
            return checkDatasets(snapshots,
                ({spec, snapshot}) => runLabelDependencyAudit({spec, strict: true, snapshot}, output), output);
        }},
    ];
    const runs = checks.map(runCheck);
    const failed: string[] = [];
    for (const [index, run] of runs.entries()) {
        const {name, passed, messages} = await run;
        console.log(`\n--- [${index + 1}/${checks.length}] ${name} ---`);
        for (const {method, args} of messages) console[method](...args);
        if (!passed) failed.push(name);
    }

    console.log('\n========================================');
    if (failed.length > 0) {
        console.error(`❌ Failed checks: ${failed.join(', ')}`);
        process.exitCode = 1;
    } else {
        console.log('✅ ALL CHECKS PASSED SUCCESSFULLY!');
    }
}

await main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
