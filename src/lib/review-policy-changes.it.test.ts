import {execFileSync, spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {afterEach, beforeEach, expect, it} from 'vitest';
import {reviewPolicyChanges} from './review-policy-changes.ts';

const scratch = resolve(import.meta.dirname, '../../temp/review-policy-tests');
const command = resolve(import.meta.dirname, '../scripts/review-policy-changes.ts');
let root: string;

function git(...args: string[]): string {
    return execFileSync('git', ['-c', 'core.fsmonitor=false', '-c', 'commit.gpgsign=false',
        '-c', 'user.name=Review fixture', '-c', 'user.email=fixture@example.org', ...args],
    {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
}

function write(file: string, contents = 'example\n'): void {
    const path = resolve(root, file);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, contents);
}

function commit(message: string): void {
    git('add', '--all');
    git('commit', '--quiet', '-m', message);
}

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'candidate-'));
    git('init', '--quiet', '-b', 'main');
    write('.gitignore', 'ignored/\n');
    write('AGENTS.md', 'original rules\n');
    commit('common starting point');
});

afterEach(() => rmSync(root, {recursive: true, force: true}));

it('includes staged and unstaged changes that cancel, untracked files, and additional planned paths', () => {
    write('AGENTS.md', 'index rules\n');
    write('src/lib/review-policy-files.ts');
    git('add', 'AGENTS.md', 'src/lib/review-policy-files.ts');
    write('AGENTS.md', 'original rules\n');
    unlinkSync(resolve(root, 'src/lib/review-policy-files.ts'));
    expect(git('diff', '--name-only', 'HEAD')).toBe('');
    write('src/scripts/review-policy-changes.ts');
    write('notes/é, ordinary.txt');
    write('ignored/hidden');

    const index = resolve(root, '.git/index');
    const before = readFileSync(index);
    // Calling from a subdirectory must still review every changed path in the checkout.
    const report = reviewPolicyChanges(resolve(root, 'notes'), undefined,
        ['./docs/spec-general.md', 'docs/../AGENTS.md', 'src\\scripts\\review-policy-changes.ts']);
    expect(report.base).toBe('HEAD');
    expect(report.mergeBase).toBe(git('rev-parse', 'HEAD'));
    expect(report.examinedFiles).toBe(5);
    expect(report.policyFiles.map(file => file.path)).toEqual([
        'AGENTS.md', 'docs/spec-general.md', 'src/lib/review-policy-files.ts', 'src/scripts/review-policy-changes.ts'
    ]);
    expect(report.policyFiles.every(file => file.reason.length > 0)).toBe(true);
    expect(readFileSync(index)).toEqual(before);
});

it('compares with the merge base of diverged branches and includes both sides of a committed rename', () => {
    const common = git('rev-parse', 'HEAD');
    git('branch', 'feature');
    write('package.json', '{}\n');
    commit('base branch advances');
    git('switch', '--quiet', 'feature');
    mkdirSync(resolve(root, 'docs'));
    renameSync(resolve(root, 'AGENTS.md'), resolve(root, 'docs/spec-general.md'));
    commit('move the policy');
    expect(reviewPolicyChanges(root)).toMatchObject({examinedFiles: 0, policyFiles: []});
    const report = reviewPolicyChanges(root, 'main');
    expect(report.mergeBase).toBe(common);
    expect(report.examinedFiles).toBe(2);
    expect(report.policyFiles.map(file => file.path)).toEqual(['AGENTS.md', 'docs/spec-general.md']);
});

it('runs the trusted CLI from another checkout, preserving paths and reporting errors separately from findings', () => {
    const candidateCommand = 'src/scripts/review-policy-changes.ts';
    write(candidateCommand, "throw new Error('executed candidate CLI')");
    write('src/lib/review-policy-files.ts', "throw new Error('executed candidate rules')");
    const run = (...args: string[]) => spawnSync(process.execPath, [command, ...args], {cwd: root, encoding: 'utf8'});
    const extra = process.platform === 'win32' ? 'lint/é, spaced.js' : 'lint/é, spaced\nline.js';
    write(extra);
    const report = run('--base=HEAD', '--file=AGENTS.md', '--file=planned, ordinary.txt');
    expect(report.status, report.stderr).toBe(0);
    expect(JSON.parse(report.stdout)).toMatchObject({examinedFiles: 5, policyFiles: [
        {path: 'AGENTS.md'}, {path: extra}, {path: 'src/lib/review-policy-files.ts'}, {path: candidateCommand}
    ]});
    for (const arg of ['--base=absent-ref', '--base=--help', '--approved', '--file=']) {
        const failure = run(arg);
        expect(failure.status).toBe(1);
        expect(failure.stdout).toBe('');
        expect(failure.stderr).toContain(arg.startsWith('--base') ? 'merge-base' : 'Usage:');
    }
    write('.git/index', 'broken index');
    expect(() => reviewPolicyChanges(root)).toThrow(/index/);
});
