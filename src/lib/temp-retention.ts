import {lstatSync, readdirSync, type Stats} from 'node:fs';
import {rm} from 'node:fs/promises';
import {basename, dirname, resolve, sep} from 'node:path';
import {parseCliArgs, type CliDefinition} from './cli.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_TEMP_RETENTION_DAYS = 14;

export const TEMP_RETENTION_CLI_OPTIONS: CliDefinition = {
    command: 'npm run prune:temp --',
    values: ['days'],
    flags: ['apply', 'json']
};

/**
 * Top-level entries of `temp/` that the harness owns as a cache or as state. `prune:temp` never
 * lists them, whatever their age, and never walks them. Each value names the owner. Add a name
 * here whenever code or configuration starts to keep something under `temp/` between runs.
 * Names are matched case-insensitively, because Windows paths are.
 */
export const PROTECTED_TEMP_ENTRIES: Readonly<Record<string, string>> = {
    // Caches that tools rebuild, but that a running tool must not lose.
    'vite': 'Vite and Vitest cache (vite.config.js cacheDir)',
    'vite-node': 'vite-node cache of the npm CLI scripts (vite.node.config.js cacheDir)',
    'typescript': 'TypeScript incremental state (tsconfig.json tsBuildInfoFile)',
    'coverage-core': 'coverage core cache and input observations (map-standards.ts, validate-coverage.ts, refresh-local-explorer.ts)',
    // State that later commands read back.
    'standards-explorer-preview': 'local standards-explorer snapshots and blob pool (vite.config.js, refresh-local-explorer.ts, store-retention.ts)',
    'spec-plans': 'spec plan baselines and matching snapshots (spec-plan.ts)',
    'validation-reports': 'immutable validation report history (validation-report.ts)',
    // Fixed fixture roots that tests create and reuse; a prune must not race a test run.
    'affected-command-fixtures': 'fixture root of check-affected-command.it.test.ts',
    'audit-command-fixtures': 'fixture root of audit-label-dependencies-command.it.test.ts',
    'docs-discovery-fixtures': 'fixture root of docs-discovery.test.ts',
    'temp-retention-fixtures': 'fixture root of temp-retention.test.ts',
    'd4-ownership': 'fixture root of spec-ownership-command.it.test.ts',
    'test-load-targets': 'fixture root of generation.test.ts',
    'test-spec-validator': 'fixture root of spec-validator.test.ts',
    'test-vqa-cache': 'fixture root of vqa-cache.test.ts',
    'vqa-test': 'fixture root of vqa-evaluator.test.ts'
};

export interface TempRootDefinition {
    /** Path relative to the project root, with forward slashes. */
    label: string;
    protectedEntries: Readonly<Record<string, string>>;
}

/** `src/temp` holds only strays: Vitest resolves relative option paths against its `src` root. */
export const TEMP_ROOTS: readonly TempRootDefinition[] = [
    {label: 'temp', protectedEntries: PROTECTED_TEMP_ENTRIES},
    {label: 'src/temp', protectedEntries: {}}
];

export type EntryKind = 'file' | 'directory' | 'link' | 'other';
export type EntryStatus = 'candidate' | 'kept' | 'protected';
export type RootState = 'scanned' | 'missing' | 'refused';

/** What the file system says about one top-level entry. Entries that are not walked have no totals. */
export interface EntryObservation {
    name: string;
    kind: EntryKind;
    /** Newest modification or creation time of the entry and of everything inside it; null when not walked. */
    newestMtimeMs: number | null;
    bytes: number | null;
    files: number | null;
    /** Path of a nested `.git`, relative to the entry. The walk stops there, so there are no totals. */
    gitCheckout?: string;
    error?: string;
}

export interface PlannedEntry {
    name: string;
    kind: EntryKind;
    status: EntryStatus;
    reason: string;
    newestMtime: string | null;
    bytes: number | null;
    files: number | null;
    gitCheckout?: string;
}

export interface RootPlan {
    root: string;
    path: string;
    state: RootState;
    candidates: number;
    kept: number;
    protected: number;
    candidateBytes: number;
    entries: PlannedEntry[];
}

export interface TempRetentionPlan {
    days: number;
    now: string;
    cutoff: string;
    cutoffMs: number;
    candidates: number;
    candidateBytes: number;
    applyCommand: string;
    roots: RootPlan[];
}

export interface TempRetentionOptions {
    projectRoot: string;
    days?: number;
    now?: number;
    roots?: readonly TempRootDefinition[];
}

export type RemovalOutcome = 'removed' | 'skipped' | 'failed';

export interface RemovalResult {
    root: string;
    name: string;
    outcome: RemovalOutcome;
    message?: string;
}

export type RemoveEntry = (path: string) => Promise<void>;

export interface ApplyTempRetentionOptions {
    /** Replaces the real deletion; for tests. */
    remove?: RemoveEntry;
    /** Must be the definitions the plan was made with. Protected names are checked again from them. */
    roots?: readonly TempRootDefinition[];
}

// ---------------------------------------------------------------------------------------------
// Pure planning
// ---------------------------------------------------------------------------------------------

const byName = (a: {name: string}, b: {name: string}): number => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

const errorMessage = (error: unknown): string => (error instanceof Error ? error.message : String(error));

export function parseRetentionDays(value: string | undefined): number {
    if (value === undefined) return DEFAULT_TEMP_RETENTION_DAYS;
    const days = Number(value);
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(days) || days < 1) {
        throw new Error(`Option --days requires a positive integer: --days=${value}.`);
    }
    return days;
}

export function parseTempRetentionArgs(args: readonly string[]): {days: number; apply: boolean; json: boolean} {
    const parsed = parseCliArgs(args, TEMP_RETENTION_CLI_OPTIONS);
    return {days: parseRetentionDays(parsed.value('days')), apply: parsed.flag('apply'), json: parsed.flag('json')};
}

export function retentionCutoff(now: number, days: number): number {
    if (!Number.isFinite(now)) throw new Error('Invalid retention clock.');
    if (!Number.isSafeInteger(days) || days < 1) throw new Error('days must be a positive integer.');
    return now - days * DAY_MS;
}

/** Owner of a protected name, or undefined. Own keys only, so `constructor` is an ordinary name. */
export function protectedOwner(name: string, protectedEntries: Readonly<Record<string, string>>): string | undefined {
    const key = name.toLowerCase();
    return Object.hasOwn(protectedEntries, key) ? protectedEntries[key] : undefined;
}

export function applyCommand(days: number): string {
    return `${TEMP_RETENTION_CLI_OPTIONS.command} --days=${days} --apply`;
}

/** An entry is a candidate only when it was walked without error and nothing in it reaches the cutoff. */
export function classifyEntry(
    observation: EntryObservation,
    cutoffMs: number,
    protectedEntries: Readonly<Record<string, string>>
): {status: EntryStatus; reason: string} {
    const owner = protectedOwner(observation.name, protectedEntries);
    if (owner) return {status: 'protected', reason: `owned by: ${owner}`};
    if (observation.gitCheckout) {
        return {status: 'protected', reason: `contains a Git checkout (${observation.gitCheckout}); remove it by hand`};
    }
    if (observation.error) return {status: 'kept', reason: `unreadable: ${observation.error}`};
    if (observation.newestMtimeMs === null) return {status: 'kept', reason: 'not measured'};
    return observation.newestMtimeMs < cutoffMs
        ? {status: 'candidate', reason: 'nothing inside is newer than the cutoff'}
        : {status: 'kept', reason: 'created or modified after the cutoff'};
}

export function planEntry(
    observation: EntryObservation,
    cutoffMs: number,
    protectedEntries: Readonly<Record<string, string>>
): PlannedEntry {
    const {newestMtimeMs, name, kind, bytes, files, gitCheckout} = observation;
    return {
        name,
        kind,
        ...classifyEntry(observation, cutoffMs, protectedEntries),
        newestMtime: newestMtimeMs === null ? null : new Date(newestMtimeMs).toISOString(),
        bytes,
        files,
        ...(gitCheckout ? {gitCheckout} : {})
    };
}

export function planRoot(
    definition: TempRootDefinition,
    path: string,
    state: RootState,
    observations: readonly EntryObservation[],
    cutoffMs: number
): RootPlan {
    const entries = observations.map(item => planEntry(item, cutoffMs, definition.protectedEntries)).sort(byName);
    const count = (status: EntryStatus): number => entries.filter(entry => entry.status === status).length;
    return {
        root: definition.label,
        path,
        state,
        candidates: count('candidate'),
        kept: count('kept'),
        protected: count('protected'),
        candidateBytes: entries
            .filter(entry => entry.status === 'candidate')
            .reduce((sum, entry) => sum + (entry.bytes ?? 0), 0),
        entries
    };
}

export function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} bytes`;
    const units = ['KiB', 'MiB', 'GiB'];
    let value = bytes / 1024;
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
        value /= 1024;
        index += 1;
    }
    return `${value.toFixed(1)} ${units[index]}`;
}

const SAMPLE_SIZE = 10;

function formatRoot(root: RootPlan): string[] {
    if (root.state === 'missing') return [`${root.root}: missing, nothing to prune`];
    if (root.state === 'refused') return [`${root.root}: refused, it is a link or not a directory`];
    const names = root.entries.filter(entry => entry.status === 'candidate').map(entry => entry.name);
    const rest = names.length - SAMPLE_SIZE;
    return [
        `${root.root}: ${root.candidates} candidates (${formatBytes(root.candidateBytes)}), `
            + `${root.kept} kept, ${root.protected} protected`,
        ...names.slice(0, SAMPLE_SIZE).map(name => `  candidate: ${name}`),
        ...(rest > 0 ? [`  ... and ${rest} more; --json lists every entry`] : []),
        ...root.entries.filter(entry => entry.gitCheckout).map(entry => `  protected: ${entry.name}: ${entry.reason}`)
    ];
}

function formatRemovals(results: readonly RemovalResult[]): string[] {
    const count = (outcome: RemovalOutcome): number => results.filter(item => item.outcome === outcome).length;
    return [
        ...results
            .filter(item => item.outcome !== 'removed')
            .map(item => `  ${item.outcome}: ${item.root}/${item.name}: ${item.message}`),
        `Removed ${count('removed')}, skipped ${count('skipped')}, failed ${count('failed')}.`
    ];
}

/** Text report. Pass the removal results after `--apply`; without them the report is a preview. */
export function formatPlan(plan: TempRetentionPlan, results?: readonly RemovalResult[]): string[] {
    const header = `${results ? 'Applied' : 'Read-only preview'}: top-level entries with nothing modified `
        + `in the last ${plan.days} days (cutoff ${plan.cutoff})`;
    const body = plan.roots.flatMap(formatRoot);
    if (results) return [header, ...body, ...formatRemovals(results)];
    return [
        header,
        ...body,
        `Total: ${plan.candidates} candidates, ${formatBytes(plan.candidateBytes)}. Nothing deleted.`,
        ...(plan.candidates > 0 ? [`Apply with: ${plan.applyCommand}`] : [])
    ];
}

/** True when the run must exit non-zero: a refused root or a deletion that failed. */
export function retentionFailed(plan: TempRetentionPlan, results: readonly RemovalResult[] = []): boolean {
    return plan.roots.some(root => root.state === 'refused') || results.some(item => item.outcome === 'failed');
}

// ---------------------------------------------------------------------------------------------
// File-system access
// ---------------------------------------------------------------------------------------------

/**
 * Resolves a top-level entry and refuses every name that is not a direct child of the root:
 * parent segments, nested paths, absolute paths and the root itself.
 */
export function entryPath(root: string, name: string): string {
    const base = resolve(root);
    const path = resolve(base, name);
    if (!name || dirname(path) !== base || basename(path) !== name) {
        throw new Error(`Refused: "${name}" is not a direct entry of ${base}.`);
    }
    return path;
}

/** lstat, so links are never followed. A path that vanished meanwhile is undefined, not an error. */
function lstatIfPresent(path: string): Stats | undefined {
    try {
        return lstatSync(path);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
        throw error;
    }
}

function kindOf(stat: Stats): EntryKind {
    if (stat.isSymbolicLink()) return 'link';
    if (stat.isDirectory()) return 'directory';
    return stat.isFile() ? 'file' : 'other';
}

function childNames(directory: string): string[] {
    try {
        return readdirSync(directory).sort();
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw error;
    }
}

type EntryTotals = {newestMtimeMs: number; bytes: number; files: number} | {gitCheckout: string};

/** Git finds `.git` under any spelling on a case-insensitive file system. */
const isGitName = (name: string): boolean => name.toLowerCase() === '.git';

/**
 * The later of modification and creation time. A copy or an extracted archive often keeps the
 * source's old modification time, and must not look two weeks old a minute after it was made.
 */
const lastTouched = (stat: Stats): number => Math.max(stat.mtimeMs, stat.birthtimeMs);

/**
 * Totals of one entry. Directories are entered; links, junctions and files only count themselves.
 * A `.git` ends the walk: the entry is a clone or a linked worktree and may hold work. A bare
 * clone has no `.git` entry and is not recognised.
 */
function walkEntry(top: string, stat: Stats): EntryTotals {
    // A `.git` directly in the root makes the root itself a repository or a linked worktree.
    if (isGitName(basename(top))) return {gitCheckout: basename(top)};
    const totals = {
        newestMtimeMs: lastTouched(stat),
        bytes: stat.isDirectory() ? 0 : stat.size,
        files: stat.isDirectory() ? 0 : 1
    };
    const pending: string[] = stat.isDirectory() ? [top] : [];
    while (pending.length > 0) {
        const directory = pending.pop()!;
        for (const child of childNames(directory)) {
            const path = `${directory}${sep}${child}`;
            if (isGitName(child)) return {gitCheckout: path.slice(top.length + 1).split(sep).join('/')};
            const childStat = lstatIfPresent(path);
            if (!childStat) continue;
            totals.newestMtimeMs = Math.max(totals.newestMtimeMs, lastTouched(childStat));
            if (childStat.isDirectory()) pending.push(path);
            else {
                totals.bytes += childStat.size;
                totals.files += 1;
            }
        }
    }
    return totals;
}

/**
 * Observes one top-level entry without following links or junctions: a link counts with its own
 * modification time and is never entered. With `walk` false only the kind is read. Returns
 * undefined when the entry no longer exists. A read error is recorded, so the entry is kept.
 */
export function observeEntry(root: string, name: string, walk = true): EntryObservation | undefined {
    const top = entryPath(root, name);
    const observation: EntryObservation = {name, kind: 'other', newestMtimeMs: null, bytes: null, files: null};
    try {
        const stat = lstatIfPresent(top);
        if (!stat) return undefined;
        observation.kind = kindOf(stat);
        return walk ? {...observation, ...walkEntry(top, stat)} : observation;
    } catch (error) {
        return {...observation, error: errorMessage(error)};
    }
}

function observeRoot(definition: TempRootDefinition, path: string): {state: RootState; observations: EntryObservation[]} {
    const stat = lstatIfPresent(path);
    if (!stat) return {state: 'missing', observations: []};
    if (!stat.isDirectory()) return {state: 'refused', observations: []};
    const observations = childNames(path)
        .map(name => observeEntry(path, name, protectedOwner(name, definition.protectedEntries) === undefined))
        .filter((item): item is EntryObservation => item !== undefined);
    return {state: 'scanned', observations};
}

/** Read-only: lists what `applyTempRetention` would delete. Creates and changes nothing. */
export function planTempRetention(options: TempRetentionOptions): TempRetentionPlan {
    const days = options.days ?? DEFAULT_TEMP_RETENTION_DAYS;
    const now = options.now ?? Date.now();
    const cutoffMs = retentionCutoff(now, days);
    const projectRoot = resolve(options.projectRoot);
    const roots = (options.roots ?? TEMP_ROOTS).map(definition => {
        const path = resolve(projectRoot, definition.label);
        const {state, observations} = observeRoot(definition, path);
        return planRoot(definition, path, state, observations, cutoffMs);
    });
    return {
        days,
        now: new Date(now).toISOString(),
        cutoff: new Date(cutoffMs).toISOString(),
        cutoffMs,
        candidates: roots.reduce((sum, root) => sum + root.candidates, 0),
        candidateBytes: roots.reduce((sum, root) => sum + root.candidateBytes, 0),
        applyCommand: applyCommand(days),
        roots
    };
}

/** The async `rm` retries EPERM and EBUSY on Windows; `rmSync` in Node 24 does not. */
export const removeEntry: RemoveEntry = path => rm(path, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});

async function removeCandidate(
    root: RootPlan,
    entry: PlannedEntry,
    cutoffMs: number,
    protectedEntries: Readonly<Record<string, string>> | undefined,
    remove: RemoveEntry
): Promise<RemovalResult> {
    const result = {root: root.root, name: entry.name};
    try {
        if (!protectedEntries) throw new Error(`Refused: "${root.root}" is not a known temp root.`);
        const path = entryPath(root.path, entry.name);
        // Look again right before deleting: the entry may have been used since the scan.
        const current = observeEntry(root.path, entry.name);
        if (!current) return {...result, outcome: 'skipped', message: 'already gone'};
        const {status, reason} = classifyEntry(current, cutoffMs, protectedEntries);
        if (status !== 'candidate') return {...result, outcome: 'skipped', message: `no longer a candidate: ${reason}`};
        await remove(path);
        return {...result, outcome: 'removed'};
    } catch (error) {
        return {...result, outcome: 'failed', message: errorMessage(error)};
    }
}

/**
 * Deletes the candidates of a plan, one after the other, and nothing else. Every candidate is
 * observed again first and skipped when it is protected or no longer old. A failing entry is
 * reported and does not stop the rest.
 */
export async function applyTempRetention(
    plan: TempRetentionPlan,
    options: ApplyTempRetentionOptions = {}
): Promise<RemovalResult[]> {
    const remove = options.remove ?? removeEntry;
    const definitions = new Map((options.roots ?? TEMP_ROOTS).map(item => [item.label, item.protectedEntries]));
    const results: RemovalResult[] = [];
    for (const root of plan.roots.filter(item => item.state === 'scanned')) {
        // The root may have been replaced by a link since the scan; deleting through it would leave the root.
        const stillDirectory = lstatIfPresent(root.path)?.isDirectory() === true;
        for (const entry of root.entries.filter(item => item.status === 'candidate')) {
            results.push(stillDirectory
                ? await removeCandidate(root, entry, plan.cutoffMs, definitions.get(root.root), remove)
                : {root: root.root, name: entry.name, outcome: 'failed', message: `Refused: ${root.path} is no longer a directory.`});
        }
    }
    return results;
}
