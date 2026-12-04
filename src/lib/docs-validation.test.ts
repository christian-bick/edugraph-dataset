import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {runDocsValidation} from './docs-validation.ts';

const scratch = resolve(import.meta.dirname, '../../temp/command-library-tests');
let root: string;
beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(join(scratch, 'docs-'));
    mkdirSync(join(root, 'docs'));
    writeFileSync(join(root, 'docs/commands.md'), '# Commands\n');
});
afterEach(() => rmSync(root, {recursive: true, force: true}));

const output = () => ({log: vi.fn(), warn: vi.fn(), error: vi.fn()});

it('reports statistics when documentation has no npm script contract', async () => {
    writeFileSync(join(root, 'package.json'), 'invalid manifest');
    const sink = output();
    const result = await runDocsValidation(root, sink);
    expect(result.errors).toEqual([]);
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('Files Scanned:'));
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('Documentation references valid'));
});

it('includes link warnings and permission drift even if the package manifest is absent', async () => {
    mkdirSync(join(root, '.agents'));
    writeFileSync(join(root, '.agents/config.json'), JSON.stringify({permissions: {allow: ['command(npm run unknown)']}}));
    writeFileSync(join(root, 'README.md'), '# Readme\n[local](file:///C:/test.md)\n');
    const sink = output();
    const result = await runDocsValidation(root, sink);
    expect(result.errors).toEqual(expect.arrayContaining([expect.stringContaining('npm run unknown')]));
    expect(result.warnings).toEqual(expect.arrayContaining([expect.stringContaining('machine-specific')]));
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining('Documentation validation failed'));
    expect(sink.warn).toHaveBeenCalledWith(expect.stringContaining('machine-specific'));
});
