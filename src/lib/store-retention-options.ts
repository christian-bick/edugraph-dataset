import type {StoreRetentionOptions} from './store-retention.ts';
import {parseCliArgs, type CliDefinition} from './cli.ts';

export const STORE_RETENTION_CLI_OPTIONS: CliDefinition = {
    command: 'npm run prune:stores --',
    values: ['spec', 'retain-days', 'apply'],
    repeatableValues: ['keep-generation'],
    flags: ['explorer', 'json', 'offline', 'help']
};

export function parseStoreRetentionArgs(args: string[], projectRoot: string) {
    const parsed = parseCliArgs(args, STORE_RETENTION_CLI_OPTIONS);
    const options: StoreRetentionOptions = {projectRoot, keepGenerations: parsed.values('keep-generation')};
    for (const name of ['spec', 'apply', 'keep-generation']) {
        for (const value of parsed.values(name)) {
            if (value.includes('=')) throw new Error(`Unknown or invalid option: --${name}=${value}.`);
        }
    }
    const spec = parsed.value('spec');
    if (spec !== undefined) options.spec = spec;
    if (parsed.flag('explorer')) options.explorer = true;
    const retainDays = parsed.value('retain-days');
    if (retainDays !== undefined) {
        if (!/^\d+$/.test(retainDays)) throw new Error(`Unknown or invalid option: --retain-days=${retainDays}.`);
        options.retainDays = Number(retainDays);
    }
    const apply = parsed.value('apply');
    const offline = parsed.flag('offline');
    const json = parsed.flag('json');
    if (offline && !apply) throw new Error('--offline is only meaningful with --apply=<preview-id>.');
    return {options, apply, offline, json};
}
