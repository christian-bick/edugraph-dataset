import type {StoreRetentionOptions} from './store-retention.ts';
import {parseCliArgs, type CliDefinition} from './cli.ts';

export const STORE_RETENTION_CLI_OPTIONS: CliDefinition = {
    command: 'npm run prune:stores --',
    values: ['retain-days', 'apply'],
    repeatableValues: ['keep-pin'],
    flags: ['shared', 'explorer', 'json', 'offline', 'help']
};

export function parseStoreRetentionArgs(args: string[], projectRoot: string) {
    const parsed = parseCliArgs(args, STORE_RETENTION_CLI_OPTIONS);
    const options: StoreRetentionOptions = {projectRoot, keepPins: parsed.values('keep-pin')};
    for (const name of ['apply', 'keep-pin']) {
        for (const value of parsed.values(name)) {
            if (!/^[a-f\d]{64}$/.test(value)) throw new Error(`Invalid SHA-256 for --${name}.`);
        }
    }
    if (parsed.flag('shared')) options.shared = true;
    if (parsed.flag('explorer')) options.explorer = true;
    const retainDays = parsed.value('retain-days');
    if (retainDays !== undefined) {
        if (!/^\d+$/.test(retainDays) || !Number.isSafeInteger(Number(retainDays)) || Number(retainDays) < 1) {
            throw new Error('Invalid --retain-days. Expected a positive integer.');
        }
        options.retainDays = Number(retainDays);
    }
    const apply = parsed.value('apply');
    const offline = parsed.flag('offline');
    const json = parsed.flag('json');
    if (offline && !apply) throw new Error('--offline is only meaningful with --apply=<preview-id>.');
    if (apply && !offline) throw new Error('--apply requires --offline maintenance.');
    if (!options.shared && !options.explorer) throw new Error('Select --shared or --explorer storage.');
    if (!options.shared && options.keepPins?.length) throw new Error('Explicit pins require --shared.');
    return {options, apply, offline, json};
}
