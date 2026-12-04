import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { rmSync } from 'node:fs';
import {
    finalizeDatasetMetadata,
    mergeModuleMetadata
} from './dataset-output.ts';

const roots: string[] = [];

function fixtureRoot(): string {
    const root = resolve(tmpdir(), `edugraph-dataset-output-${process.pid}-${roots.length}`);
    roots.push(root);
    mkdirSync(root, { recursive: true });
    return root;
}

function writeRows(path: string, rows: unknown[]): void {
    mkdirSync(resolve(path, '..'), { recursive: true });
    writeFileSync(path, `${rows.map(row => JSON.stringify(row)).join('\n')}\n`);
}

afterEach(() => {
    for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

describe('metadata writing', () => {
    it('writes empty metadata for an empty split and leaves absent splits alone', () => {
        const root = fixtureRoot();
        mkdirSync(resolve(root, 'train', 'empty'), {recursive: true});
        finalizeDatasetMetadata(root, 'validation');
        finalizeDatasetMetadata(root, 'train');
        expect(readFileSync(resolve(root, 'train', 'metadata.jsonl'), 'utf-8')).toBe('');
    });

    it('merges regenerated rows with preserved rows and rebuilds root metadata', () => {
        const root = fixtureRoot();
        const moduleDir = resolve(root, 'train', 'writing');
        writeRows(resolve(moduleDir, '.metadata.jsonl'), [
            { file_name: 'stroke.png', sample_key: 'stroke', generator: 'writing', view: 'numbers-write-stroke' }
        ]);

        mergeModuleMetadata(moduleDir, [
            { file_name: 'standard.png', sample_key: 'standard', generator: 'writing', view: 'numbers-write-standard' }
        ]);
        finalizeDatasetMetadata(root, 'train');

        const moduleMetadata = readFileSync(resolve(moduleDir, '.metadata.jsonl'), 'utf-8');
        expect(moduleMetadata).toContain('standard.png');
        expect(moduleMetadata).toContain('stroke.png');
        const rootMetadata = readFileSync(resolve(root, 'train', 'metadata.jsonl'), 'utf-8');
        expect(rootMetadata).toContain('writing/standard.png');
        expect(rootMetadata).toContain('writing/stroke.png');
    });
});
