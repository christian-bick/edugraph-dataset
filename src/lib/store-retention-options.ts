import type {StoreRetentionOptions} from './store-retention.ts';

export function parseStoreRetentionArgs(args: string[], projectRoot: string) {
    const options: StoreRetentionOptions = {projectRoot, keepGenerations: []};
    let apply: string | undefined;
    let offline = false;
    let json = false;
    const seen = new Set<string>();
    for (const arg of args) {
        const [flag, value, extra] = arg.split('=');
        if (extra !== undefined) throw new Error(`Unknown or invalid option: ${arg}.`);
        if (seen.has(flag) && flag !== '--keep-generation') throw new Error(`Duplicate option: ${flag}.`);
        seen.add(flag);
        if (arg === '--explorer') options.explorer = true;
        else if (arg === '--json') json = true;
        else if (arg === '--offline') offline = true;
        else if (flag === '--spec' && value) options.spec = value;
        else if (flag === '--retain-days' && /^\d+$/.test(value ?? '')) options.retainDays = Number(value);
        else if (flag === '--keep-generation' && value) options.keepGenerations!.push(value);
        else if (flag === '--apply' && value) apply = value;
        else throw new Error(`Unknown or invalid option: ${arg}.`);
    }
    if (offline && !apply) throw new Error('--offline is only meaningful with --apply=<preview-id>.');
    return {options, apply, offline, json};
}
