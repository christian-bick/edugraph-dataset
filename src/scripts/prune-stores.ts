import {fileURLToPath} from 'node:url';
import {applyStoreRetention, planStoreRetention} from '../lib/store-retention.ts';
import {parseStoreRetentionArgs, STORE_RETENTION_CLI_OPTIONS} from '../lib/store-retention-options.ts';
import {parseCliArgs} from '../lib/cli.ts';

const args = process.argv.slice(2);
if (args.length === 0 || parseCliArgs(args, STORE_RETENTION_CLI_OPTIONS).flag('help')) {
    console.log('Usage: npm run prune:stores -- [--shared] [--explorer] [--retain-days=30]');
    console.log('       [--keep-pin=<sha256> ...] [--json] [--apply=<preview-id> --offline]');
    console.log('Select shared evidence, explorer blobs or both. The default preview is read-only.');
    console.log('Shared evidence retains active, committed, newest two, recent and explicitly pinned manifests');
    console.log('and every image they reference. Use --keep-pin for other retained releases and rollback pins.');
    console.log('Explorer retention keeps all snapshots and their blobs. Both stores retain recent orphan images.');
    console.log('Use --json for candidate paths and logical sizes. Stop readers before applying a reviewed preview.');
    process.exit(0);
}
const {options, apply, offline, json} = parseStoreRetentionArgs(args, fileURLToPath(new URL('../../', import.meta.url)));
console.error('Checking the selected stores and their references. Large stores can take several minutes.');
const plan = apply ? applyStoreRetention(options, apply, offline) : planStoreRetention(options);
if (json) console.log(JSON.stringify(plan, null, 2));
else {
    console.log(`${apply ? 'Applied' : 'Read-only preview'}: ${plan.id}`);
    console.log(`Retained evidence pins: ${plan.retainedPins.length}. Explorer snapshots: ${plan.retainedExplorerSnapshots.length}.`);
    for (const kind of ['manifest', 'image', 'explorer-blob'] as const) {
        const entries = plan.candidates.filter(item => item.kind === kind);
        console.log(`${kind}: ${entries.length} candidates, ${entries.reduce((sum, item) => sum + item.bytes, 0)} logical bytes`);
    }
    console.log(`Total candidate bytes: ${plan.reclaimableBytes} (hard links may reduce physical space recovered).`);
    if (!apply) console.log('Review --json for paths. Nothing deleted. Apply requires this preview id and --offline.');
}
