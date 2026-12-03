import {parseCliArgs} from '../lib/cli.ts';
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {
    buildCoverageManifest,
    buildCurrentStandardsCoverage,
    parseStandardsTree
} from '../lib/standards-coverage.ts';
import {createWorkCounters} from '../lib/work-counters.ts';
import {projectCoverageData, resolveCoverageCore} from '../lib/coverage-core.ts';
import {
    publishCoverageInputObservation,
    resolveCurrentCoverageInputs
} from '../lib/coverage-observation.ts';
import {readCanonicalStandardsTree} from '../lib/standards-source.ts';
import {
    resolveOntologySemanticUsage
} from '../lib/external-semantics.ts';
import type {DataView} from '../standards-explorer/types.ts';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run generate:standards-explorer --',
    values: ['output-dir', 'core-cache-dir', 'channel', 'source-ref', 'source-sha', 'grade'],
    flags: ['rebuild-graph', 'k8', 'exclude-hs']
});
const outputDir = path.resolve(projectRoot, args.value('output-dir') || path.join('public', 'coverage', 'preview'));
const coreCacheDir = path.resolve(projectRoot, args.value('core-cache-dir') || path.join('temp', 'coverage-core'));
const channel = (args.value('channel') || 'preview') as DataView;
const sourceRef = args.value('source-ref') || process.env.GITHUB_REF_NAME || 'working-tree';
const sourceSha = args.value('source-sha') || process.env.GITHUB_SHA || 'working-tree';
const rebuildGraph = args.flag('rebuild-graph');

if (channel !== 'latest' && channel !== 'preview') {
    throw new Error(`Invalid --channel=${channel}. Expected "latest" or "preview".`);
}

async function main() {
    console.log('--- Initiating CCSS Ontology Mapping Pipeline ---');
    const counters = createWorkCounters();
    const sourceTree = parseStandardsTree(readCanonicalStandardsTree(projectRoot));
    const generatedAt = new Date().toISOString();
    const grade = args.value('grade');
    const excludeHighSchool = args.flag('k8') || args.flag('exclude-hs');
    const resolvedInputs = await resolveCurrentCoverageInputs({
        projectRoot,
        root: coreCacheDir,
        sourceRef,
        sourceSha,
        grade,
        excludeHighSchool,
        rebuildGraph,
        counters,
        ontologyUsageSha256: async () =>
            (await resolveOntologySemanticUsage(projectRoot, 'ccss')).usage.input_sha256
    });
    const inputs = resolvedInputs.inputs;
    const ontologyVersion = inputs.ontology.version;
    console.log(
        `[Coverage observation] ${resolvedInputs.reused_observation ? 'HIT' : 'MISS'}: `
        + resolvedInputs.reason
    );
    const core = await resolveCoverageCore({
        root: coreCacheDir,
        inputs,
        counters,
        rebuildGraph,
        build: async () => ({
            tree: sourceTree,
            coverage: await buildCurrentStandardsCoverage({
                standardsMap: sourceTree.standardsMap,
                ontologyVersion,
                generatedAt,
                counters,
                grade,
                excludeHighSchool
            })
        })
    });
    publishCoverageInputObservation(coreCacheDir, resolvedInputs.observation);
    const tree = parseStandardsTree(core.artifact.tree);
    const coverage = projectCoverageData(core.artifact.coverage, generatedAt, ontologyVersion);
    console.log(
        `[Coverage core] ${core.reused ? 'HIT' : rebuildGraph ? 'REBUILT' : 'MISS'} `
        + `${core.artifact.core_input_key} at ${core.directory}`
    );
    const manifest = buildCoverageManifest({
        channel,
        inputs,
        generatedAt
    });

    fs.mkdirSync(outputDir, {recursive: true});
    fs.writeFileSync(path.join(outputDir, 'ccss-tree.json'), JSON.stringify(tree, null, 2));
    fs.writeFileSync(path.join(outputDir, 'ccss-coverage.json'), JSON.stringify(coverage, null, 2));
    fs.writeFileSync(path.join(outputDir, 'coverage-manifest.json'), JSON.stringify(manifest, null, 2));

    console.log(`Mapping pipeline complete: ${coverage.metadata.covered_count}/${coverage.metadata.total_leaves_scanned} covered.`);
    console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
