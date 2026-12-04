import {
    existsSync, lstatSync, lutimesSync, mkdirSync, mkdtempSync, readdirSync, symlinkSync, utimesSync, writeFileSync
} from 'node:fs';
import {rm} from 'node:fs/promises';
import {dirname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi, type Mock} from 'vitest';
import {
    applyCommand, applyTempRetention, classifyEntry, entryPath, formatBytes, formatPlan, observeEntry,
    parseRetentionDays, parseTempRetentionArgs, planRoot, planTempRetention, protectedOwner, removeEntry,
    retentionCutoff, retentionFailed, PROTECTED_TEMP_ENTRIES, TEMP_ROOTS,
    type EntryObservation, type PlannedEntry, type RootPlan, type TempRetentionPlan
} from './temp-retention.ts';

// The walker's fs calls pass through, except where a test injects a failure by path.
vi.mock('node:fs', async importOriginal => {
    const actual = await importOriginal<typeof import('node:fs')>();
    return {...actual, default: actual, lstatSync: vi.fn(actual.lstatSync), readdirSync: vi.fn(actual.readdirSync)};
});
const actualFs = await vi.importActual<typeof import('node:fs')>('node:fs');

const DAY = 24 * 60 * 60 * 1000;
// Whole seconds, so a modification time set with utimes reads back exactly. The clock is far in the
// future because creation times count too and cannot be set: every fixture is then created long
// before any cutoff, and only the modification times that the tests set decide its age.
const NOW = Math.floor(Date.now() / 1000) * 1000 + 1000 * DAY;
const CUTOFF = NOW - 14 * DAY;
// Vitest's root is src, so the scratch parent is resolved from this file, not from the working directory.
const scratch = fileURLToPath(new URL('../../temp/temp-retention-fixtures/', import.meta.url));
let project: string;

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    project = mkdtempSync(resolve(scratch, 'fixture-'));
});

afterEach(async () => {
    vi.mocked(lstatSync).mockImplementation(actualFs.lstatSync as never);
    vi.mocked(readdirSync).mockImplementation(actualFs.readdirSync as never);
    if (!project.startsWith(scratch)) throw new Error('Unexpected fixture cleanup path');
    await rm(project, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
});

const at = (...segments: string[]): string => resolve(project, ...segments);

function setTime(path: string, time: number): void {
    const date = new Date(time);
    if (lstatSync(path).isSymbolicLink()) lutimesSync(path, date, date);
    else utimesSync(path, date, date);
}

/** Ages a path and everything inside it, directories included; links are aged, never followed. */
function age(path: string, days: number): void {
    if (lstatSync(path).isDirectory()) readdirSync(path).forEach(child => age(resolve(path, child), days));
    setTime(path, NOW - days * DAY);
}

function file(relativePath: string, days: number, content = 'x'): string {
    const path = at(relativePath);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
    setTime(path, NOW - days * DAY);
    return path;
}

function directory(relativePath: string): string {
    mkdirSync(at(relativePath), {recursive: true});
    return at(relativePath);
}

/** Junction on Windows, symbolic link elsewhere. False when the platform refuses to create one. */
function link(target: string, path: string): boolean {
    try {
        symlinkSync(target, path, 'junction');
        return true;
    } catch {
        return false;
    }
}

const plan = (days = 14): TempRetentionPlan => planTempRetention({projectRoot: project, days, now: NOW});
const root = (result: TempRetentionPlan, label: string): RootPlan => result.roots.find(item => item.root === label)!;
const entry = (result: TempRetentionPlan, label: string, name: string): PlannedEntry =>
    root(result, label).entries.find(item => item.name === name)!;
const observation = (values: Partial<EntryObservation>): EntryObservation =>
    ({name: 'entry', kind: 'directory', newestMtimeMs: CUTOFF - 1, bytes: 1, files: 1, ...values});
const fsError = (code: string): Error => Object.assign(new Error(`${code}: injected`), {code});

/** Makes one fs call of the walker fail for every path with the given ending. */
function failRead(call: 'lstatSync' | 'readdirSync', ending: string, code: string): void {
    const actual = actualFs[call] as (...args: unknown[]) => unknown;
    const mock = (call === 'lstatSync' ? lstatSync : readdirSync) as unknown as Mock;
    mock.mockImplementation((path: unknown, ...rest: unknown[]) => {
        if (String(path).endsWith(ending)) throw fsError(code);
        return actual(path, ...rest);
    });
}

describe('command line', () => {
    it('defaults to a 14-day read-only preview', () => {
        expect(parseTempRetentionArgs([])).toEqual({days: 14, apply: false, json: false});
    });

    it('reads days, apply and json', () => {
        expect(parseTempRetentionArgs(['--days=7', '--apply', '--json'])).toEqual({days: 7, apply: true, json: true});
    });

    it.each(['0', '-1', '1.5', 'abc', '1e2', ' 7', '99999999999999999999'])('rejects --days=%s', value => {
        expect(() => parseRetentionDays(value)).toThrow('positive integer');
    });

    it.each([['--day=7'], ['--force'], ['temp'], ['--apply=yes'], ['--days'], ['--apply', '--apply']])(
        'rejects %s', (...args) => {
            expect(() => parseTempRetentionArgs(args)).toThrow(/Usage: npm run prune:temp --/);
        });

    it('prints the exact command to apply', () => {
        expect(applyCommand(30)).toBe('npm run prune:temp -- --days=30 --apply');
    });
});

describe('classification', () => {
    it('keeps an entry exactly at the cutoff and lists one that is older', () => {
        expect(classifyEntry(observation({newestMtimeMs: CUTOFF}), CUTOFF, {}).status).toBe('kept');
        expect(classifyEntry(observation({newestMtimeMs: CUTOFF - 1}), CUTOFF, {}).status).toBe('candidate');
        expect(retentionCutoff(NOW, 14)).toBe(CUTOFF);
    });

    it('rejects an invalid clock or window', () => {
        expect(() => retentionCutoff(Number.NaN, 14)).toThrow('clock');
        expect(() => retentionCutoff(NOW, 0)).toThrow('positive integer');
        expect(() => planTempRetention({projectRoot: project, days: 1.5})).toThrow('positive integer');
    });

    it('protects by name before age, without regard to case', () => {
        const owners = {vite: 'the cache'};
        expect(classifyEntry(observation({name: 'Vite'}), CUTOFF, owners))
            .toEqual({status: 'protected', reason: 'owned by: the cache'});
        expect(protectedOwner('vite-old', owners)).toBeUndefined();
    });

    it('treats inherited object keys as ordinary names', () => {
        expect(protectedOwner('constructor', PROTECTED_TEMP_ENTRIES)).toBeUndefined();
        expect(protectedOwner('__proto__', PROTECTED_TEMP_ENTRIES)).toBeUndefined();
    });

    it('keeps what it could not read or measure, and protects a Git checkout', () => {
        expect(classifyEntry(observation({error: 'EPERM'}), CUTOFF, {})).toEqual({status: 'kept', reason: 'unreadable: EPERM'});
        expect(classifyEntry(observation({newestMtimeMs: null}), CUTOFF, {}).status).toBe('kept');
        expect(classifyEntry(observation({gitCheckout: 'clone/.git'}), CUTOFF, {}).status).toBe('protected');
    });

    it('names an owner for every protected entry, in lower case', () => {
        for (const [name, owner] of Object.entries(PROTECTED_TEMP_ENTRIES)) {
            expect(name).toBe(name.toLowerCase());
            expect(owner.length).toBeGreaterThan(10);
        }
        for (const name of ['vite', 'vite-node', 'typescript', 'coverage-core', 'standards-explorer-preview']) {
            expect(protectedOwner(name, PROTECTED_TEMP_ENTRIES)).toBeDefined();
        }
        expect(TEMP_ROOTS.map(item => [item.label, Object.keys(item.protectedEntries).length > 0]))
            .toEqual([['temp', true], ['src/temp', false]]);
    });

    it('orders entries by name and sums only candidates', () => {
        const planned = planRoot({label: 'temp', protectedEntries: {keep: 'owner'}}, '/repo/temp', 'scanned', [
            observation({name: 'b', bytes: 5}),
            observation({name: 'keep', bytes: 100}),
            observation({name: 'a', bytes: 7}),
            observation({name: 'B', newestMtimeMs: CUTOFF, bytes: 1000})
        ], CUTOFF);
        expect(planned.entries.map(item => item.name)).toEqual(['B', 'a', 'b', 'keep']);
        expect(planned).toMatchObject({candidates: 2, kept: 1, protected: 1, candidateBytes: 12});
    });
});

describe('planning against the file system', () => {
    it('applies the age boundary to real modification times', () => {
        file('temp/at-cutoff.log', 14);
        setTime(file('temp/one-second-older.log', 14), CUTOFF - 1000);
        const result = plan();
        expect(entry(result, 'temp', 'at-cutoff.log')).toMatchObject({kind: 'file', status: 'kept'});
        expect(entry(result, 'temp', 'one-second-older.log')).toMatchObject({
            status: 'candidate', bytes: 1, files: 1, newestMtime: new Date(CUTOFF - 1000).toISOString()
        });
        expect(plan(15).candidates).toBe(0);
    });

    it('keeps an old-looking directory when one nested file is newer', () => {
        file('temp/task/a/b/c/old.txt', 60);
        file('temp/task/old.txt', 60);
        age(at('temp/task'), 60);
        setTime(at('temp/task/a/b/c/old.txt'), NOW - DAY);
        expect(lstatSync(at('temp/task')).mtimeMs).toBeLessThan(CUTOFF);
        expect(entry(plan(), 'temp', 'task')).toMatchObject({
            kind: 'directory', status: 'kept', files: 2, newestMtime: new Date(NOW - DAY).toISOString()
        });
    });

    it('keeps a directory whose only fresh item is a nested empty directory', () => {
        file('temp/task/old.txt', 60);
        directory('temp/task/a/fresh');
        age(at('temp/task'), 60);
        setTime(at('temp/task/a/fresh'), NOW);
        expect(entry(plan(), 'temp', 'task').status).toBe('kept');
    });

    it('lists a directory with its total size once everything inside is old', () => {
        file('temp/task/a/one.txt', 60, '12345');
        file('temp/task/two.txt', 60, '123');
        directory('temp/empty');
        age(at('temp'), 60);
        const result = plan();
        expect(entry(result, 'temp', 'task')).toMatchObject({status: 'candidate', bytes: 8, files: 2});
        expect(entry(result, 'temp', 'empty')).toMatchObject({status: 'candidate', bytes: 0, files: 0});
        expect(root(result, 'temp')).toMatchObject({state: 'scanned', candidates: 2, kept: 0, protected: 0, candidateBytes: 8});
    });

    it('never lists or walks a protected entry, and protects by name only in its own root', () => {
        for (const name of Object.keys(PROTECTED_TEMP_ENTRIES)) file(`temp/${name}/state.json`, 400);
        file('src/temp/vite/stray.json', 400);
        age(at('temp'), 400);
        age(at('src/temp'), 400);
        vi.mocked(readdirSync).mockClear();
        const result = plan();
        expect(vi.mocked(readdirSync).mock.calls.map(call => String(call[0]))).toContain(at('src/temp/vite'));
        expect(root(result, 'temp')).toMatchObject({candidates: 0, kept: 0, protected: Object.keys(PROTECTED_TEMP_ENTRIES).length});
        expect(entry(result, 'temp', 'vite')).toMatchObject({status: 'protected', bytes: null, files: null, newestMtime: null});
        expect(vi.mocked(readdirSync).mock.calls.map(call => String(call[0])))
            .not.toContain(at('temp/vite'));
        expect(entry(result, 'src/temp', 'vite').status).toBe('candidate');
    });

    it('protects an entry that contains a Git checkout or a linked worktree', () => {
        file('temp/clones/repo/.git/HEAD', 400);
        file('temp/worktrees/feature/.git', 400, 'gitdir: elsewhere');
        age(at('temp'), 400);
        const result = plan();
        expect(entry(result, 'temp', 'clones')).toMatchObject({status: 'protected', gitCheckout: 'repo/.git', bytes: null});
        expect(entry(result, 'temp', 'worktrees')).toMatchObject({status: 'protected', gitCheckout: 'feature/.git'});
        expect(formatPlan(result)).toContain(
            '  protected: clones: contains a Git checkout (repo/.git); remove it by hand');
    });

    it('plans both roots and adds them up', () => {
        file('temp/old.log', 30, '1234');
        file('temp/new.log', 1);
        file('src/temp/stray/coverage.json', 30, '12');
        age(at('src/temp'), 30);
        const result = plan();
        expect(result.roots.map(item => [item.root, item.path, item.candidates, item.kept])).toEqual([
            ['temp', at('temp'), 1, 1],
            ['src/temp', at('src/temp'), 1, 0]
        ]);
        expect(result).toMatchObject({
            days: 14, candidates: 2, candidateBytes: 6, cutoffMs: CUTOFF,
            now: new Date(NOW).toISOString(), cutoff: new Date(CUTOFF).toISOString(),
            applyCommand: 'npm run prune:temp -- --days=14 --apply'
        });
    });

    it('produces the same plan twice', () => {
        for (const name of ['b', 'a', 'C', 'c.txt', '10', '9']) file(`temp/${name}`, 30);
        expect(root(plan(), 'temp').entries.map(item => item.name)).toEqual(['10', '9', 'C', 'a', 'b', 'c.txt']);
        expect(JSON.stringify(plan())).toBe(JSON.stringify(plan()));
    });

    it('treats a missing root as empty, not as an error', async () => {
        const result = plan();
        expect(result.roots.map(item => item.state)).toEqual(['missing', 'missing']);
        expect(result).toMatchObject({candidates: 0, candidateBytes: 0});
        expect(retentionFailed(result)).toBe(false);
        expect(formatPlan(result)).toContain('src/temp: missing, nothing to prune');
        expect(await applyTempRetention(result)).toEqual([]);
        expect(existsSync(at('temp'))).toBe(false);
    });

    it('uses the real clock and the default window when none is given', () => {
        file('temp/old.log', 30);
        const result = planTempRetention({projectRoot: project});
        expect(result.days).toBe(14);
        expect(Date.parse(result.now)).toBeLessThan(NOW - 999 * DAY);
    });

    it('keeps a fresh copy that carries an old modification time', () => {
        // A copy or an extracted archive keeps the source's timestamp; its creation time is today.
        const copied = file('temp/copied.log', 0);
        utimesSync(copied, new Date(Date.now() - 400 * DAY), new Date(Date.now() - 400 * DAY));
        const result = planTempRetention({projectRoot: project});
        expect(entry(result, 'temp', 'copied.log')).toMatchObject({
            status: 'kept', reason: 'created or modified after the cutoff'
        });
    });

    it('protects a repository or worktree whose .git sits directly in a root, under any spelling', async () => {
        file('temp/.git/HEAD', 400);
        file('temp/upper/.GIT/HEAD', 400);
        file('src/temp/.git', 400, 'gitdir: elsewhere');
        age(at('temp'), 400);
        age(at('src/temp'), 400);
        const result = plan();
        expect(entry(result, 'temp', '.git')).toMatchObject({status: 'protected', gitCheckout: '.git'});
        expect(entry(result, 'temp', 'upper')).toMatchObject({status: 'protected', gitCheckout: '.GIT'});
        expect(entry(result, 'src/temp', '.git')).toMatchObject({kind: 'file', status: 'protected'});
        expect(await applyTempRetention(result)).toEqual([]);
    });

    it('refuses a root that is a file', () => {
        file('temp', 30);
        const result = plan();
        expect(root(result, 'temp')).toMatchObject({state: 'refused', entries: []});
        expect(retentionFailed(result)).toBe(true);
        expect(formatPlan(result)).toContain('temp: refused, it is a link or not a directory');
    });
});

describe('links and junctions', () => {
    it('never follows a link, and removes it as a link', async ({skip}) => {
        const outside = file('outside/precious.txt', 0, 'keep me');
        directory('temp/task');
        file('temp/task/old.txt', 60, '12');
        if (!link(at('outside'), at('temp/top-link')) || !link(at('outside'), at('temp/task/nested-link'))) skip();
        age(at('temp'), 60);
        expect(lstatSync(outside).mtimeMs).toBe(NOW);

        const result = plan();
        expect(entry(result, 'temp', 'top-link')).toMatchObject({kind: 'link', status: 'candidate', files: 1});
        // The fresh file behind the nested link neither keeps the directory nor counts towards its size.
        expect(entry(result, 'temp', 'task')).toMatchObject({
            status: 'candidate', files: 2, bytes: 2 + lstatSync(at('temp/task/nested-link')).size
        });

        const removals = await applyTempRetention(result);
        expect(removals.map(item => item.outcome)).toEqual(['removed', 'removed']);
        expect(existsSync(at('temp/top-link'))).toBe(false);
        expect(existsSync(at('temp/task'))).toBe(false);
        expect(actualFs.readFileSync(outside, 'utf8')).toBe('keep me');
    });

    it('deletes nothing through a root that became a link after the scan', async ({skip}) => {
        file('temp/old.log', 60);
        file('elsewhere/old.log', 60);
        const result = plan();
        expect(result.candidates).toBe(1);
        await rm(at('temp'), {recursive: true, force: true});
        if (!link(at('elsewhere'), at('temp'))) skip();
        const removals = await applyTempRetention(result);
        expect(removals).toEqual([
            {root: 'temp', name: 'old.log', outcome: 'failed', message: expect.stringContaining('no longer a directory')}
        ]);
        expect(existsSync(at('elsewhere/old.log'))).toBe(true);
        expect(retentionFailed(result, removals)).toBe(true);
    });

    it('refuses a root that is a link', async ({skip}) => {
        file('elsewhere/old.log', 60);
        if (!link(at('elsewhere'), at('temp'))) skip();
        const result = plan();
        expect(root(result, 'temp')).toMatchObject({state: 'refused', candidates: 0});
        expect(await applyTempRetention(result)).toEqual([]);
        expect(existsSync(at('elsewhere/old.log'))).toBe(true);
    });
});

describe('paths outside the root', () => {
    it.each(['../outside.txt', '..', '.', '', 'a/b', `a${sep}b`, 'a/../b', resolve('/elsewhere/file')])(
        'refuses "%s"', name => {
            expect(() => entryPath(at('temp'), name)).toThrow('Refused');
        });

    it('accepts a direct entry, also one whose name starts with dots', () => {
        expect(entryPath(at('temp'), 'task')).toBe(at('temp', 'task'));
        expect(entryPath(at('temp'), '..task')).toBe(at('temp', '..task'));
    });

    it('does not delete a forged candidate outside the root or in an unknown root', async () => {
        const outside = file('outside.txt', 60);
        file('temp/old.log', 60);
        const forged = plan();
        root(forged, 'temp').entries.push({...entry(forged, 'temp', 'old.log'), name: '../outside.txt'});
        forged.roots.push({...root(forged, 'temp'), root: 'out', path: at('.')});
        const remove = vi.fn(removeEntry);

        const removals = await applyTempRetention(forged, {remove});
        expect(removals).toEqual([
            {root: 'temp', name: 'old.log', outcome: 'removed'},
            {root: 'temp', name: '../outside.txt', outcome: 'failed', message: expect.stringContaining('Refused')},
            {root: 'out', name: 'old.log', outcome: 'failed', message: expect.stringContaining('not a known temp root')},
            {root: 'out', name: '../outside.txt', outcome: 'failed', message: expect.stringContaining('not a known temp root')}
        ]);
        expect(remove).toHaveBeenCalledExactlyOnceWith(at('temp', 'old.log'));
        expect(existsSync(outside)).toBe(true);
        expect(retentionFailed(forged, removals)).toBe(true);
    });

    it('does not delete a forged candidate that is protected', async () => {
        file('temp/vite/deps.json', 400);
        age(at('temp'), 400);
        const forged = plan();
        entry(forged, 'temp', 'vite').status = 'candidate';
        expect(await applyTempRetention(forged)).toEqual([{
            root: 'temp', name: 'vite', outcome: 'skipped', message: expect.stringContaining('owned by')
        }]);
        expect(existsSync(at('temp/vite/deps.json'))).toBe(true);
    });
});

describe('apply', () => {
    it('deletes exactly the candidates', async () => {
        file('temp/old-task/a/b.txt', 60);
        file('temp/old.log', 60);
        file('temp/new-task/a.txt', 1);
        file('temp/typescript/tsconfig.tsbuildinfo', 400);
        file('temp/clone/.git/HEAD', 400);
        file('src/temp/stray/coverage.json', 60);
        file('src/keep.ts', 400);
        age(at('temp/old-task'), 60);
        age(at('src/temp'), 60);
        const result = plan();

        const removals = await applyTempRetention(result);
        expect(removals).toEqual([
            {root: 'temp', name: 'old-task', outcome: 'removed'},
            {root: 'temp', name: 'old.log', outcome: 'removed'},
            {root: 'src/temp', name: 'stray', outcome: 'removed'}
        ]);
        expect(readdirSync(at('temp')).sort()).toEqual(['clone', 'new-task', 'typescript']);
        expect(readdirSync(at('src')).sort()).toEqual(['keep.ts', 'temp']);
        expect(readdirSync(at('src/temp'))).toEqual([]);
        expect(retentionFailed(result, removals)).toBe(false);
        expect(plan().candidates).toBe(0);
        expect(formatPlan(result, removals).at(-1)).toBe('Removed 3, skipped 0, failed 0.');
    });

    it('reports a failing deletion and continues with the rest', async () => {
        for (const name of ['a.log', 'b.log', 'c.log']) file(`temp/${name}`, 60);
        const result = plan();
        const remove = vi.fn(async (path: string) => {
            if (path.endsWith('b.log')) throw fsError('EPERM');
            await removeEntry(path);
        });

        const removals = await applyTempRetention(result, {remove});
        expect(removals).toEqual([
            {root: 'temp', name: 'a.log', outcome: 'removed'},
            {root: 'temp', name: 'b.log', outcome: 'failed', message: 'EPERM: injected'},
            {root: 'temp', name: 'c.log', outcome: 'removed'}
        ]);
        expect(readdirSync(at('temp'))).toEqual(['b.log']);
        expect(retentionFailed(result, removals)).toBe(true);
        expect(formatPlan(result, removals).slice(-2)).toEqual([
            '  failed: temp/b.log: EPERM: injected',
            'Removed 2, skipped 0, failed 1.'
        ]);
    });

    it('skips a candidate that was used or removed after the scan', async () => {
        file('temp/revived/notes.txt', 60);
        file('temp/gone.log', 60);
        age(at('temp/revived'), 60);
        const result = plan();
        setTime(at('temp/revived/notes.txt'), NOW);
        await removeEntry(at('temp/gone.log'));

        const removals = await applyTempRetention(result);
        expect(removals).toEqual([
            {root: 'temp', name: 'gone.log', outcome: 'skipped', message: 'already gone'},
            {root: 'temp', name: 'revived', outcome: 'skipped', message: 'no longer a candidate: created or modified after the cutoff'}
        ]);
        expect(existsSync(at('temp/revived/notes.txt'))).toBe(true);
        expect(retentionFailed(result, removals)).toBe(false);
    });
});

describe('read errors', () => {
    it('keeps an entry whose directory cannot be listed', () => {
        file('temp/locked/inner/a.txt', 60);
        age(at('temp'), 60);
        failRead('readdirSync', `${sep}inner`, 'EPERM');
        expect(entry(plan(), 'temp', 'locked')).toMatchObject({
            kind: 'directory', status: 'kept', reason: 'unreadable: EPERM: injected', bytes: null
        });
    });

    it('keeps an entry that cannot be inspected', () => {
        file('temp/locked.log', 60);
        failRead('lstatSync', 'locked.log', 'EBUSY');
        expect(entry(plan(), 'temp', 'locked.log')).toMatchObject({kind: 'other', status: 'kept'});
    });

    it('ignores what disappears during the walk', () => {
        file('temp/task/vanished-file.txt', 60, '1234');
        file('temp/task/vanished-dir/a.txt', 60, '1234');
        file('temp/task/stays.txt', 60, '12');
        file('temp/vanished.log', 60);
        age(at('temp'), 60);
        failRead('lstatSync', 'vanished-file.txt', 'ENOENT');
        failRead('readdirSync', 'vanished-dir', 'ENOENT');
        expect(entry(plan(), 'temp', 'task')).toMatchObject({status: 'candidate', bytes: 2, files: 1});
        expect(observeEntry(at('temp'), 'never-there')).toBeUndefined();
    });
});

describe('report', () => {
    it('ends a preview with the command to apply, and omits it when there is nothing to do', () => {
        file('temp/new.log', 1);
        expect(formatPlan(plan())).toEqual([
            `Read-only preview: top-level entries with nothing modified in the last 14 days (cutoff ${new Date(CUTOFF).toISOString()})`,
            'temp: 0 candidates (0 bytes), 1 kept, 0 protected',
            'src/temp: missing, nothing to prune',
            'Total: 0 candidates, 0 bytes. Nothing deleted.'
        ]);
        file('temp/old.log', 30, '12345');
        const lines = formatPlan(plan(7));
        expect(lines.slice(1, 3)).toEqual(['temp: 1 candidates (5 bytes), 1 kept, 0 protected', '  candidate: old.log']);
        expect(lines.at(-1)).toBe('Apply with: npm run prune:temp -- --days=7 --apply');
    });

    it('shows the first ten candidates of a root and counts the rest', () => {
        for (let index = 0; index < 12; index++) file(`temp/old-${String(index).padStart(2, '0')}.log`, 30);
        const lines = formatPlan(plan());
        expect(lines.filter(line => line.startsWith('  candidate: '))).toHaveLength(10);
        expect(lines).toContain('  ... and 2 more; --json lists every entry');
    });

    it('formats sizes in binary units', () => {
        expect([0, 1023, 1024, 1536, 5 * 1024 ** 2, 3 * 1024 ** 3, 2048 * 1024 ** 3].map(formatBytes))
            .toEqual(['0 bytes', '1023 bytes', '1.0 KiB', '1.5 KiB', '5.0 MiB', '3.0 GiB', '2048.0 GiB']);
    });
});
