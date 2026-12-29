import {parseCliArgs} from '../lib/cli.ts';
import 'dotenv/config';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildCoverageBundles} from '../lib/coverage-bundles.ts';
import {publishCoverage} from '../lib/coverage-publication.ts';
import {createWorkCounters} from '../lib/work-counters.ts';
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
    const counters = createWorkCounters();
    const bundles = await buildCoverageBundles({
        projectRoot, root: coreCacheDir, counters, channel, sourceRef, sourceSha, rebuildGraph,
        generatedAt: new Date().toISOString(), grade: args.value('grade'),
        excludeHighSchool: args.flag('k8') || args.flag('exclude-hs'), log: console.log
    });
    const catalog = await publishCoverage(outputDir, bundles);
    for (const [index, bundle] of bundles.entries()) {
        const {metadata} = bundle.coverage;
        console.log(`${catalog.bundles[index].displayName}: ${metadata.covered_count}/${metadata.total_leaves_scanned} covered.`);
    }
    console.log(`[Work counters] ${JSON.stringify(counters.snapshot())}`);
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
