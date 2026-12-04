import {execFileSync} from 'node:child_process';
import {posix, win32} from 'node:path';
import {classifyReviewPolicyFile} from './review-policy-files.ts';

function git(cwd: string, args: string[]): string {
    return execFileSync('git', ['--no-optional-locks', '-c', 'core.fsmonitor=false', ...args], {
        cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 32 * 1024 * 1024
    });
}

function plannedPath(file: string): string {
    const path = posix.normalize(file.replaceAll('\\', '/'));
    if (win32.isAbsolute(path) || /^[a-z]:/i.test(path) || path === '..' || path.startsWith('../')
        || path === '.' || path.endsWith('/')) {
        throw new Error(`Expected a repository-relative file path for --file, received ${JSON.stringify(file)}.`);
    }
    return path;
}

/** Inventory each Git transition separately: an unstaged edit can exactly undo a staged policy change. */
export function reviewPolicyChanges(cwd: string, base = 'HEAD', plannedFiles: readonly string[] = []) {
    const files = new Set(plannedFiles.map(plannedPath));
    const root = git(cwd, ['rev-parse', '--show-toplevel']).replace(/\r?\n$/, '');
    const mergeBase = git(root, ['merge-base', '--', base, 'HEAD']).trim();
    // Disabling rename detection exposes both paths of a move as a deletion and an addition.
    const diff = ['diff', '--name-only', '-z', '--no-renames', '--no-ext-diff', '--no-textconv', '--ignore-submodules=none'];
    for (const command of [
        [...diff, mergeBase, 'HEAD', '--'],
        [...diff, '--cached', 'HEAD', '--'],
        [...diff, '--'],
        ['ls-files', '--others', '--exclude-standard', '-z']
    ]) {
        for (const file of git(root, command).split('\0')) {
            if (file) files.add(file);
        }
    }
    const policyFiles = [...files].sort().flatMap(path => {
        const reason = classifyReviewPolicyFile(path);
        return reason ? [{path, reason}] : [];
    });
    return {base, mergeBase, examinedFiles: files.size, policyFiles};
}
