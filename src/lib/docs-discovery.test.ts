import {copyFileSync, existsSync, mkdirSync, mkdtempSync, symlinkSync, writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {dirname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, describe, expect, it} from 'vitest';
import {runNodeCheck, type CheckMessage} from '../scripts/check-subprocess.ts';
import {collectDocumentation} from './docs-discovery.ts';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const fixtureRoot = resolve(projectRoot, 'temp/docs-discovery-fixtures');
const fixtures: string[] = [];

function fixture(): string {
    mkdirSync(fixtureRoot, {recursive: true});
    const root = mkdtempSync(resolve(fixtureRoot, 'gate-'));
    fixtures.push(root);
    return root;
}

function write(root: string, path: string, content: string): void {
    const destination = resolve(root, path);
    mkdirSync(dirname(destination), {recursive: true});
    writeFileSync(destination, content);
}

async function removeFixture(root: string): Promise<void> {
    if (!resolve(root).startsWith(`${fixtureRoot}${sep}`)) throw new Error('Unexpected fixture cleanup path');
    // Node 24.19's synchronous removal mishandles Windows permission-denied retries.
    await rm(root, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
}

afterEach(async () => {
    for (const root of fixtures.splice(0)) await removeFixture(root);
});

describe('documentation discovery', () => {
    it.skipIf(process.platform !== 'win32')('removes a fixture after a child releases its Windows directory lock', async () => {
        const root = fixture();
        write(root, 'sentinel.txt', 'temporary fixture');
        const child = spawn(process.execPath, ['-e', `
            process.on('message', () => process.exit(0));
            process.send('ready');
            setTimeout(() => process.exit(2), 5000).unref();
        `], {cwd: root, windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc']});
        const closed = new Promise<void>(resolve => child.once('close', () => resolve()));
        let release: ReturnType<typeof setTimeout> | undefined;
        try {
            expect((await once(child, 'message'))[0]).toBe('ready');
            // Cleanup must yield while the child still holds the directory.
            release = setTimeout(() => child.send('release', () => {}), 300);
            await removeFixture(root);
            expect(existsSync(root)).toBe(false);
            await closed;
            expect(child.exitCode).toBe(0);
        } finally {
            clearTimeout(release);
            child.kill();
            await closed;
        }
    }, 10_000);

    it('tolerates missing documentation roots and consumers', () => {
        expect(collectDocumentation(fixture())).toEqual(new Map());
    });

    it('recursively collects Markdown from docs and skills, with stable repository-relative paths', () => {
        const root = fixture();
        const paths = [
            'docs/spec-general.md', 'docs/plan/nested/migration.md', 'docs/history/migration.md',
            '.agents/skills/review/SKILL.md', '.agents/skills/review/references/nested/EXAMPLE.MD',
            'docs/commands.md', 'docs/content-authoring.md', 'AGENTS.md', 'README.md',
        ];
        for (const path of paths) write(root, path, path);
        write(root, 'docs/plan/ignored.json', '{}');
        write(root, 'src/ignored.md', '# Outside authored documentation');
        const first = collectDocumentation(root);
        expect([...first.keys()].sort()).toEqual([...paths].sort());
        expect([...first]).toEqual([...collectDocumentation(root)]);
        for (const [path, content] of first) expect(content).toBe(path);
    });

    it('does not follow directory links or revisit a linked tree', () => {
        const root = fixture();
        write(root, 'docs/plan/real.md', '# Plan');
        symlinkSync(resolve(root, 'docs'), resolve(root, 'docs/plan/loop'), 'junction');
        expect([...collectDocumentation(root).keys()]).toEqual(['docs/plan/real.md']);
    });

    it('does not traverse a linked documentation root', () => {
        const root = fixture();
        write(root, 'other/example.md', '# Outside documentation');
        symlinkSync(resolve(root, 'other'), resolve(root, 'docs'), 'junction');
        expect(collectDocumentation(root)).toEqual(new Map());
    });
});

/** Prepare the public check:docs entry point in an isolated repository fixture. */
function prepareCheckDocs(root: string, scripts: Record<string, string> = {}): string[] {
    for (const path of ['src/scripts/validate-docs.ts', 'src/scripts/docs-validation.ts', 'src/lib/cli.ts',
        'src/lib/docs-validator.ts', 'src/lib/docs-discovery.ts', 'src/lib/agent-permissions.ts',
        'src/scripts/check-subprocess.ts']) {
        mkdirSync(dirname(resolve(root, path)), {recursive: true});
        copyFileSync(resolve(projectRoot, path), resolve(root, path));
    }
    write(root, 'package.json', JSON.stringify({type: 'module', scripts}));
    write(root, 'vite.config.js', `
        import {writeFileSync} from 'node:fs';
        export default {plugins: [{name: 'observe-server-shutdown', closeBundle() {
            writeFileSync('.vite-closed', 'closed');
        }}]};
    `);
    return [
        resolve(projectRoot, 'node_modules/vite-node/dist/cli.mjs'), 'src/scripts/validate-docs.ts'
    ];
}

function runCheckDocs(root: string, scripts: Record<string, string> = {}) {
    const result = spawnSync(process.execPath, prepareCheckDocs(root, scripts), {cwd: root, encoding: 'utf8', timeout: 30_000});
    return {...result, closed: existsSync(resolve(root, '.vite-closed'))};
}

function commandFixture(): string {
    const root = fixture();
    write(root, 'docs/commands.md', '# Commands\n');
    write(root, 'docs/README.md', '# References\n[Rules](spec-general.md)\n');
    write(root, 'docs/spec-general.md', '# Rules\n### SPEC-1 — Matching\n## Audit\nSPEC-1\n');
    write(root, 'docs/plan/nested/migration.md', '# Migration\nSee SPEC-1.\n');
    write(root, 'docs/history/migration.md', '# Completed migration\nSee SPEC-1.\n');
    write(root, '.agents/skills/review/SKILL.md', '# Review\n[Guide](references/guide.md#steps)\n');
    write(root, '.agents/skills/review/references/guide.md', '# Guide\n## Steps\nSee SPEC-1.\n');
    return root;
}

describe('public check:docs command', () => {
    it('replays a warning before the success message with its original severity', async () => {
        const root = commandFixture();
        write(root, 'README.md', '# Fixture\n[Absolute link](file:///old/machine.md)\n');
        const messages: CheckMessage[] = [];
        const passed = await runNodeCheck(root, prepareCheckDocs(root), {
            log: (...args) => messages.push({method: 'log', args}),
            warn: (...args) => messages.push({method: 'warn', args}),
            error: (...args) => messages.push({method: 'error', args}),
        }, {orderedDiagnostics: true});
        expect(passed).toBe(true);
        expect(existsSync(resolve(root, '.vite-closed'))).toBe(true);
        expect(messages.slice(-3)).toEqual([
            {method: 'log', args: [expect.stringContaining('Warnings (1)')]},
            {method: 'warn', args: [expect.stringContaining('machine-specific absolute link')]},
            {method: 'log', args: [expect.stringContaining('Documentation references valid')]},
        ]);
    }, 35_000);

    it('accepts nested plans and skill references without normative Audit sections', () => {
        const result = runCheckDocs(commandFixture());
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(0);
        expect(result.stdout).toContain('Files Scanned:     7');
        expect(result.stdout).toContain('Documentation references valid');
        expect(result.closed).toBe(true);
    }, 35_000);

    it('fails through the command for a broken deeply nested plan link', () => {
        const root = commandFixture();
        write(root, 'docs/plan/nested/migration.md', '# Migration\n[missing](missing.md)\n');
        const result = runCheckDocs(root);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(1);
        expect(result.stderr).toContain('docs/plan/nested/migration.md: link target "missing.md" does not exist');
        expect(result.stderr).not.toContain('has no "## Audit"');
        expect(result.closed).toBe(true);
    }, 35_000);

    it('fails through the command when the agent permission list names a script the package does not define', () => {
        const root = commandFixture();
        write(root, '.agents/config.json', JSON.stringify({permissions: {allow: ['command(npm run gone)']}}));
        const result = runCheckDocs(root);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(1);
        expect(result.stderr).toContain('"command(npm run gone)" names a script that package.json does not define');
        expect(result.closed).toBe(true);
    }, 35_000);

    it('fails through the command for an unrouted harness guide and an npm script missing from the command table', () => {
        const root = commandFixture();
        write(root, 'docs/harness/generation.md', '# Generation\nNo Audit section is needed here.\n');
        write(root, 'docs/commands.md', '# Commands\n| `npm run check:docs` | Check documents |\n');
        const result = runCheckDocs(root, {'check:docs': 'true', build: 'true'});
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(1);
        expect(result.stdout).toContain('Harness Guides:    1');
        expect(result.stderr).toContain('docs/harness/generation.md: not routed from docs/README.md');
        expect(result.stderr).toContain('docs/commands.md: does not list the npm script "build"');
        expect(result.stderr).not.toContain('"check:docs"');
        expect(result.stderr).not.toContain('has no "## Audit"');
        expect(result.closed).toBe(true);
    }, 35_000);

    it('fails through the command for undefined rules and broken cross-file anchors in skill references', () => {
        const root = commandFixture();
        write(root, '.agents/skills/review/references/guide.md',
            '# Guide\n## Steps\nSee SPEC-999 and [plan](../../../../docs/plan/nested/migration.md#missing).\n');
        const result = runCheckDocs(root);
        expect(result.error).toBeUndefined();
        expect(result.status, result.stdout + result.stderr).toBe(1);
        expect(result.stderr).toContain('references/guide.md: cites rule SPEC-999');
        expect(result.stderr).toContain('unknown anchor "#missing" in docs/plan/nested/migration.md');
        expect(result.closed).toBe(true);
    }, 35_000);
});
