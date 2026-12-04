import {spawnSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {expect, it} from 'vitest';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const legacyEntry = 'src/scripts/audit-label-dependencies.ts';
const leanConfig = ['-c', 'vite.node.config.js'];

function run(...args: string[]) {
    return spawnSync(process.execPath, [resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), ...args], {
        cwd: projectRoot, encoding: 'utf8', timeout: 30_000,
    });
}

it.each([
    {entry: legacyEntry, label: 'default Vite config', options: []},
    {entry: legacyEntry, label: 'explicit lean config', options: leanConfig},
    {entry: legacyEntry, label: 'vite-node script mode', options: ['--script']},
    {entry: 'src/scripts/audit-label-dependencies-cli.ts', label: 'npm command config', options: leanConfig},
])('rejects invalid arguments at $entry with $label', ({options, entry}) => {
    const result = run(...options, entry, '--spec=ccss', '--strict', '--unexpected');
    expect(result.error).toBeUndefined();
    expect(result.status, result.stdout + result.stderr).toBe(1);
    expect(result.stderr).toContain('Unknown option or positional argument: --unexpected');
    expect(result.stderr).toContain('Usage: npm run audit:label-dependencies');
}, 35_000);

it('can import the audit runner through another vite-node entry without running its CLI', async () => {
    const fixtures = resolve(projectRoot, 'temp/audit-command-fixtures');
    mkdirSync(fixtures, {recursive: true});
    const directory = mkdtempSync(resolve(fixtures, 'import-'));
    try {
        const entry = resolve(directory, 'import-audit.ts');
        const auditUrl = pathToFileURL(resolve(projectRoot, 'src/lib/audit-label-dependencies.ts'));
        writeFileSync(entry, `
            import {runLabelDependencyAudit} from ${JSON.stringify(auditUrl.href)};
            console.log('Audit runner import: ' + typeof runLabelDependencyAudit);
        `);
        const result = run(...leanConfig, entry, '--spec=ccss', legacyEntry);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(0);
        expect(result.stdout.trim()).toBe('Audit runner import: function');
        expect(result.stderr).toBe('');
    } finally {
        if (!directory.startsWith(`${fixtures}${sep}`)) throw new Error('Unexpected audit fixture path');
        await rm(directory, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
    }
}, 35_000);
