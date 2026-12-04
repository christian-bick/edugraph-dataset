import {execFileSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {relative, resolve} from 'node:path';
import type {ESLint} from 'eslint';
import ts from 'typescript';
import {isScriptImportSource} from './eslint/no-script-imports.ts';

/** Git defines authored sources for both the full gate and a selection of affected importers. */
export async function lintRepository(projectRoot: string, files?: readonly string[]): Promise<ESLint.LintResult[]> {
    const root = resolve(projectRoot);
    const key = (file: string) => ts.sys.useCaseSensitiveFileNames ? file : file.toLowerCase();
    const selected = files && new Set(files.map(file => key(resolve(root, file.replaceAll('\\', '/')))));
    const inventory = execFileSync('git', ['-c', 'core.fsmonitor=false', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
        cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024
    });
    const sources = [...new Set(inventory.split('\0'))].filter(isScriptImportSource).sort()
        .map(file => resolve(root, file))
        .filter(file => (!selected || selected.has(key(file))) && statSync(file, {throwIfNoEntry: false})?.isFile());
    if (!sources.length) return [];
    const {ESLint} = await import('eslint');
    // Keep Git-tracked sources even inside ignored directories, including ESLint's default node_modules ignore.
    return new ESLint({
        cwd: root,
        overrideConfigFile: resolve(root, 'eslint.config.mjs'),
        globInputPaths: false,
        ignorePatterns: ['!**/*']
    }).lintFiles(sources);
}

/** Use the same editor rule IDs and one-based source locations at every command entry point. */
export async function checkLint(projectRoot: string, files?: readonly string[],
    output: Pick<Console, 'log' | 'error'> = console): Promise<boolean> {
    const results = await lintRepository(projectRoot, files);
    for (const {filePath, messages} of results) {
        const path = relative(projectRoot, filePath).replaceAll('\\', '/');
        for (const {line, column, severity, message, ruleId} of messages) {
            const location = line ? `${path}:${line}:${column}` : path;
            const detail = `${location} ${message}${ruleId ? ` [${ruleId}]` : ''}`;
            if (severity === 2) output.error(detail);
            else output.log(detail);
        }
    }
    const passed = results.every(result => result.errorCount === 0);
    if (passed) output.log(`ESLint passed (${results.length} ${results.length === 1 ? 'file' : 'files'}).`);
    return passed;
}
