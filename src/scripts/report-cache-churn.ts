import { execFileSync } from 'child_process';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import { isUnionSpec, resolveDatasetDir } from '../lib/dataset-paths.ts';
import {assertEvidencePin, evidenceRoot} from '../lib/evidence-store.ts';
import {currentReportEvidence, evidenceChurn} from '../lib/evidence-reports.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');

function gitShow(ref: string, relPath: string): string {
    try {
        return execFileSync('git', ['show', `${ref}:${relPath}`], {
            cwd: PROJECT_ROOT,
            encoding: 'utf-8',
            maxBuffer: 64 * 1024 * 1024,
            stdio: ['ignore', 'pipe', 'ignore']
        });
    } catch {
        return '';
    }
}

async function main() {
    const args = parseCliArgs(process.argv.slice(2), {
        command: 'npm run report:churn --',
        values: ['spec', 'ref']
    });
    const ref = getCliOption(args, 'ref') || 'HEAD';

    const specName = getCliOption(args, 'spec');
    if (!specName) {
        console.error('❌ Error: The --spec parameter is required.');
        console.error('Usage: npm run report:churn -- --spec=<spec_module> [--ref=<git-ref>]');
        process.exit(1);
    }
    if (isUnionSpec(specName)) {
        console.error('❌ Error: the union dataset has no VQA cache of its own.');
        console.error('Churn is tracked per standard — e.g. npm run report:churn -- --spec=ccss');
        process.exit(1);
    }
    const datasetFolderName = resolveDatasetDir(specName);

    console.log(`--- VQA Cache Churn Report [${datasetFolderName}] vs ${ref} ---\n`);

    const snapshot = await currentReportEvidence(PROJECT_ROOT);
    const commit = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`],
        {cwd: PROJECT_ROOT, encoding: 'utf-8'}).trim();
    const stats = evidenceChurn(snapshot.manifest, specName, file => gitShow(commit, file));
    assertEvidencePin(evidenceRoot(PROJECT_ROOT), snapshot.id);
    console.log(stats.summary);
    console.log(`Stable (identity + image unchanged): ${stats.stable}`);
    console.log(`Image changed, same identity: ${stats.changed}`);
    console.log(`Added identities: ${stats.added}`);
    console.log('The Git cache records physical samples. Retired consumer links are outside this comparison.');
    for (const key of stats.renderChanged) console.log(`Render/code change: ${key}`);
    for (const key of stats.attemptShifted) console.log(`Attempt shift: ${key}`);
    for (const key of stats.seedSchemeChanged) console.log(`Seed scheme change: ${key}`);
}

await main();
