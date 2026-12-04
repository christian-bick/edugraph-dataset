import {execFileSync, spawnSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

export function isLintSource(file: string): boolean {
    return /\.(?:[cm]?[jt]s|[jt]sx)$/i.test(file);
}

/** Git includes tracked sources even after they match an ignore rule, and excludes ignored untracked files. */
function lintSources(root: string, files?: readonly string[]): string[] {
    const key = (file: string) => process.platform === 'win32' ? file.toLowerCase() : file;
    const selected = files && new Set(files.map(file => key(resolve(root, file.replaceAll('\\', '/')))));
    const inventory = execFileSync('git', ['-c', 'core.fsmonitor=false', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
        cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024
    });
    return [...new Set(inventory.split('\0'))].filter(isLintSource).sort().filter(file => {
        const path = resolve(root, file);
        return (!selected || selected.has(key(path))) && statSync(path, {throwIfNoEntry: false})?.isFile();
    });
}

/** Budget for the 32,767-character Windows process command line, including quoted paths and the launcher. */
export function lintPathBatches(files: readonly string[], budget = 24_000): string[][] {
    const batches: string[][] = [];
    let batch: string[] = [];
    let size = 0;
    for (const file of files) {
        const argument = './' + file;
        const cost = Buffer.byteLength(argument) + 3;
        if (batch.length && size + cost > budget) {
            batches.push(batch);
            batch = [];
            size = 0;
        }
        batch.push(argument);
        size += cost;
    }
    if (batch.length) batches.push(batch);
    return batches;
}

interface BiomeReport {
    summary: {unchanged: number; skipped: number};
    diagnostics: {
        severity: string;
        message: string;
        category: string;
        location?: {path?: string; start?: {line: number; column: number}};
    }[];
}

/** Run Biome against the exact Git inventory and give each gate identical source diagnostics. */
export function checkLint(projectRoot: string, files?: readonly string[], output: Pick<Console, 'log' | 'error'> = console): boolean {
    const root = resolve(projectRoot);
    const sources = lintSources(root, files);
    const cli = createRequire(import.meta.url).resolve('@biomejs/biome/bin/biome');
    let passed = true;
    for (const batch of lintPathBatches(sources)) {
        // Git already handled ignore rules; tracked files stay selected even if .gitignore matches them.
        const result = spawnSync(process.execPath, [cli, 'lint', '--config-path=./biome.json', '--vcs-use-ignore-file=false',
            '--reporter=json', '--max-diagnostics=none', ...batch], {cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024});
        if (result.error) throw result.error;
        let report: BiomeReport;
        try {
            report = JSON.parse(result.stdout);
        } catch {
            throw new Error(result.stderr.trim() || result.stdout.trim() || `Biome exited with ${result.signal ?? result.status}.`);
        }
        for (const {severity, message, category, location} of report.diagnostics) {
            const file = location?.path?.replaceAll('\\', '/');
            const start = location?.start;
            const path = file && start?.line ? `${file}:${start.line}:${start.column}` : file;
            const detail = `${path ? path + ' ' : ''}[${category}] ${message}`;
            if (severity === 'error' || severity === 'fatal') output.error(detail);
            else output.log(detail);
        }
        if (result.status !== 0 || report.summary.skipped || report.summary.unchanged !== batch.length) {
            passed = false;
            if (!report.diagnostics.length) output.error(result.stderr.trim() || 'Biome did not lint every selected source.');
        }
    }
    if (passed) output.log(`Biome passed (${sources.length} ${sources.length === 1 ? 'file' : 'files'}).`);
    return passed;
}
