import { execFileSync } from 'child_process';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { VqaCacheEntry } from '../lib/vqa-cache.ts';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import { isUnionSpec, resolveDatasetDir } from '../lib/dataset-paths.ts';
import {currentEvidence} from '../lib/evidence-pool.ts';
import {assertEvidencePin, evidenceRoot} from '../lib/evidence-store.ts';
import {evidenceChurn} from '../lib/evidence-reports.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');

/**
 * Compares the working-tree VQA cache against a git ref (default HEAD) by
 * joining entries on their structural sample_key. Rows whose identity is
 * unchanged but whose image hash differs are exactly the invalidations that
 * should not happen when the change was unrelated — a non-empty
 * "identity unchanged, image changed" list after an unrelated change is a
 * determinism regression.
 */

interface ChurnStats {
    stable: number;
    renderChanged: string[];
    attemptShifted: string[];
    seedSchemeChanged: string[];
    added: number;
    removed: number;
}

function parseEntries(content: string): Map<string, VqaCacheEntry> {
    const map = new Map<string, VqaCacheEntry>();
    for (const line of content.split('\n')) {
        if (!line.trim()) continue;
        try {
            const entry: VqaCacheEntry = JSON.parse(line);
            if (entry.sample_key) {
                map.set(entry.sample_key, entry);
            }
        } catch {
            // Ignore malformed lines
        }
    }
    return map;
}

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

function gitListCacheFiles(ref: string, relDir: string): string[] {
    try {
        const output = execFileSync('git', ['ls-tree', '-r', '--name-only', ref, relDir], {
            cwd: PROJECT_ROOT,
            encoding: 'utf-8',
            stdio: ['ignore', 'pipe', 'ignore']
        });
        return output.split('\n').filter(f => f.endsWith('.jsonl'));
    } catch {
        return [];
    }
}

function main() {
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

    const relDir = `cache/vqa-validation/${datasetFolderName}`;
    const absDir = resolve(PROJECT_ROOT, relDir);

    console.log(`--- VQA Cache Churn Report [${datasetFolderName}] vs ${ref} ---\n`);

    const snapshot = currentEvidence(PROJECT_ROOT);
    if (snapshot) {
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
        return;
    }

    const currentFiles = existsSync(absDir)
        ? readdirSync(absDir).filter(f => f.endsWith('.jsonl')).map(f => `${relDir}/${f}`)
        : [];
    const refFiles = gitListCacheFiles(ref, relDir);
    const allFiles = Array.from(new Set([...currentFiles, ...refFiles])).sort();

    if (allFiles.length === 0) {
        console.log('No cache files found in working tree or ref.');
        return;
    }

    const totals: ChurnStats = { stable: 0, renderChanged: [], attemptShifted: [], seedSchemeChanged: [], added: 0, removed: 0 };

    for (const relPath of allFiles) {
        const moduleName = relPath.split('/').pop()!.replace('.jsonl', '');
        const absPath = resolve(PROJECT_ROOT, relPath);
        const currentContent = existsSync(absPath) ? readFileSync(absPath, 'utf-8') : '';
        const refContent = gitShow(ref, relPath);

        const current = parseEntries(currentContent);
        const previous = parseEntries(refContent);

        const stats: ChurnStats = { stable: 0, renderChanged: [], attemptShifted: [], seedSchemeChanged: [], added: 0, removed: 0 };

        for (const [sampleKey, entry] of current.entries()) {
            const prev = previous.get(sampleKey);
            if (!prev) {
                stats.added++;
                continue;
            }
            if (prev.image_sha256 === entry.image_sha256) {
                stats.stable++;
            } else if (prev.attempt !== entry.attempt) {
                stats.attemptShifted.push(sampleKey);
            } else if (prev.seed !== entry.seed) {
                stats.seedSchemeChanged.push(sampleKey);
            } else {
                stats.renderChanged.push(sampleKey);
            }
        }
        for (const sampleKey of previous.keys()) {
            if (!current.has(sampleKey)) stats.removed++;
        }

        const churned = stats.renderChanged.length + stats.attemptShifted.length + stats.seedSchemeChanged.length;
        if (churned > 0 || stats.added > 0 || stats.removed > 0) {
            console.log(`[${moduleName}] stable: ${stats.stable}, changed: ${churned}, added: ${stats.added}, removed: ${stats.removed}`);
            for (const key of stats.renderChanged) {
                console.log(`    🖼️  image changed (same seed & attempt — code/render change): ${key}`);
            }
            for (const key of stats.attemptShifted) {
                console.log(`    🔀 attempt shifted (collision or generator behavior change): ${key}`);
            }
            for (const key of stats.seedSchemeChanged) {
                console.log(`    ⚠️  seed changed for same identity (seed scheme change!): ${key}`);
            }
        }

        totals.stable += stats.stable;
        totals.renderChanged.push(...stats.renderChanged);
        totals.attemptShifted.push(...stats.attemptShifted);
        totals.seedSchemeChanged.push(...stats.seedSchemeChanged);
        totals.added += stats.added;
        totals.removed += stats.removed;
    }

    const totalChurn = totals.renderChanged.length + totals.attemptShifted.length + totals.seedSchemeChanged.length;
    console.log(`\n--- Totals ---`);
    console.log(`Stable (identity + image unchanged): ${totals.stable}`);
    console.log(`Image changed, same identity:        ${totalChurn}`);
    console.log(`  of which render/code changes:      ${totals.renderChanged.length}`);
    console.log(`  of which attempt shifts:           ${totals.attemptShifted.length}`);
    console.log(`  of which seed scheme changes:      ${totals.seedSchemeChanged.length}`);
    console.log(`Added identities:                    ${totals.added}`);
    console.log(`Removed identities:                  ${totals.removed}`);
    if (totalChurn === 0) {
        console.log(`\n✅ No identity-preserving image churn detected.`);
    } else {
        console.log(`\nℹ️ Review the changed identities above: if your change should not have affected them, this is a determinism regression.`);
    }
}

main();
