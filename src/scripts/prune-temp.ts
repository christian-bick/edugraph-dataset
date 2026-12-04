import {fileURLToPath} from 'node:url';
import {
    applyTempRetention,
    formatPlan,
    parseTempRetentionArgs,
    planTempRetention,
    retentionFailed
} from '../lib/temp-retention.ts';

/**
 * Age-based cleanup of scratch entries in `temp/` and of strays in `src/temp/`.
 * Usage: npm run prune:temp -- [--days=14] [--apply] [--json]
 * The default is a read-only preview. Harness caches and state are protected by name, see
 * PROTECTED_TEMP_ENTRIES in src/lib/temp-retention.ts.
 */
async function main(): Promise<void> {
    const {days, apply, json} = parseTempRetentionArgs(process.argv.slice(2));
    const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
    const started = Date.now();
    const plan = planTempRetention({projectRoot, days});
    const removals = apply ? await applyTempRetention(plan) : undefined;
    // The duration goes to stderr: stdout stays valid JSON, and a preview ends with the apply command.
    console.error(`Finished in ${((Date.now() - started) / 1000).toFixed(1)} s.`);
    if (json) console.log(JSON.stringify(removals ? {...plan, removals} : plan, null, 2));
    else formatPlan(plan, removals).forEach(line => console.log(line));
    if (retentionFailed(plan, removals)) process.exitCode = 1;
}

main().catch(error => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});
