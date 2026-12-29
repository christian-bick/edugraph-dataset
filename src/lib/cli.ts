/**
 * Strictly resolves a named `--<name>=<value>` CLI option for pipeline
 * scripts. The npm config env var (`npm run x --name=value` sets
 * `npm_config_name`) takes precedence, then an exact `--name=<value>`
 * argument. Matching is deliberately strict: `--respec=x` never satisfies
 * `spec`, and a value containing `name=` can not confuse the parser.
 * Returns undefined for missing options and empty values.
 */
export function getCliOption(args: readonly string[] | ParsedCliArgs, name: string): string | undefined {
    const envValue = process.env[`npm_config_${name.replace(/-/g, '_')}`];
    if (envValue) {
        return envValue;
    }
    if ('value' in args) return args.value(name);
    const prefix = `--${name}=`;
    return args.find(a => a.startsWith(prefix))?.slice(prefix.length) || undefined;
}

export interface CliDefinition {
    command: string;
    values?: readonly string[];
    flags?: readonly string[];
    repeatableValues?: readonly string[];
}

export interface ParsedCliArgs {
    value(name: string): string | undefined;
    values(name: string): string[];
    flag(name: string): boolean;
}

export const GENERATION_CLI_OPTIONS: CliDefinition = {
    command: 'npm run generate:dataset --',
    values: ['spec', 'generator', 'view', 'concurrency'],
    flags: ['affected', 'rebuild-graph', 'reset-graph', 'training-only', 'from-lock']
};

export const VALIDATION_CLI_OPTIONS: CliDefinition = {
    command: 'npm run validate:dataset --',
    values: ['spec', 'generator', 'view', 'concurrency', 'report'],
    flags: ['force', 'retry-failed', 'rebuild-graph', 'audit', 'ci', 'report-only', 'log-prompts']
};

/** Parse the complete command before work starts; unrecognized arguments never widen its scope. */
export function parseCliArgs(args: readonly string[], definition: CliDefinition): ParsedCliArgs {
    const repeatable = new Set(definition.repeatableValues);
    const valueNames = new Set([...(definition.values ?? []), ...repeatable]);
    const flagNames = new Set(definition.flags);
    const usage = `Usage: ${definition.command}${[
        ...[...valueNames].map(name => ` [--${name}=<value>${repeatable.has(name) ? ' ...' : ''}]`),
        ...[...flagNames].map(name => ` [--${name}]`)
    ].join('')}`;
    const fail = (message: string): never => { throw new Error(`${message}\n${usage}`); };
    const values = new Map<string, string[]>();
    const flags = new Set<string>();
    for (const arg of args) {
        const separator = arg.indexOf('=');
        const name = arg.slice(2, separator < 0 ? undefined : separator);
        if (!arg.startsWith('--') || (!valueNames.has(name) && !flagNames.has(name))) {
            fail(`Unknown option or positional argument: ${arg}`);
        }
        if (flagNames.has(name)) {
            if (separator >= 0) fail(`Option --${name} does not accept a value.`);
            if (flags.has(name)) fail(`Duplicate option: --${name}.`);
            flags.add(name);
        } else {
            const value = separator < 0 ? '' : arg.slice(separator + 1);
            if (!value.trim()) fail(`Option --${name} requires a nonempty value: --${name}=<value>.`);
            const previous = values.get(name);
            if (previous && !repeatable.has(name)) fail(`Duplicate option: --${name}.`);
            values.set(name, [...(previous ?? []), value]);
        }
    }
    return {
        value: name => values.get(name)?.[0],
        values: name => [...(values.get(name) ?? [])],
        flag: name => flags.has(name)
    };
}
