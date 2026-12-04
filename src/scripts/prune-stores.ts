import {fileURLToPath} from 'node:url';
import {applyStoreRetention, planStoreRetention} from '../lib/store-retention.ts';
import {parseStoreRetentionArgs, STORE_RETENTION_CLI_OPTIONS} from '../lib/store-retention-options.ts';
import {parseCliArgs} from '../lib/cli.ts';

const args = process.argv.slice(2);
const parsed = parseCliArgs(args, STORE_RETENTION_CLI_OPTIONS);
if (args.length === 0 || parsed.flag('help')) {
    console.log('Usage: npm run prune:stores -- --spec=<name> [--explorer] [--retain-days=30]');
    console.log('       [--keep-generation=<id> ...] [--json] [--apply=<preview-id> --offline]');
    console.log('Default: read-only preview. Retains current, newest two and recent generations, explicit pins,');
    console.log('their referenced shards, recent orphan shards/blobs, and assets of every existing explorer snapshot.');
    console.log('Use --explorer alone for explorer blobs. --json lists every candidate and its logical byte size.');
    console.log('Before --apply, stop readers or pin their generations; --offline acknowledges maintenance mode.');
    process.exit(0);
}
const {options, apply, offline, json} = parseStoreRetentionArgs(args, fileURLToPath(new URL('../../', import.meta.url)));
console.error('Checking the full historical store and its references; large stores can take several minutes.');
const plan = apply ? applyStoreRetention(options, apply, offline) : planStoreRetention(options);
if (json) console.log(JSON.stringify(plan, null, 2));
else {
    console.log(`${apply ? 'Applied' : 'Read-only preview'}: ${plan.id}`);
    console.log(`Retained generations: ${plan.retainedGenerations.length}; explorer snapshots: ${plan.retainedExplorerSnapshots.length}`);
    for (const kind of ['generation', 'shard', 'explorer-blob'] as const) {
        const entries = plan.candidates.filter(item => item.kind === kind);
        console.log(`${kind}: ${entries.length} candidates, ${entries.reduce((sum, item) => sum + item.bytes, 0)} logical bytes`);
    }
    console.log(`Total candidate bytes: ${plan.reclaimableBytes} (hard links may reduce physical space recovered).`);
    for (const path of plan.damagedExecutionLogs) {
        console.log(`Damaged execution log (diagnostic only; removed with its generation once unretained): ${path}`);
    }
    if (!apply) console.log('Review --json for paths. Nothing deleted. Apply requires this preview id and --offline.');
}
