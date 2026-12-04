import {
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    writeFileSync
} from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import type {StoredDatasetRow} from './dataset-store.ts';

function readJsonLines(path: string): StoredDatasetRow[] {
    if (!existsSync(path)) return [];
    return readFileSync(path, 'utf-8')
        .split('\n')
        .filter(line => line.trim() !== '')
        .map(line => JSON.parse(line) as StoredDatasetRow);
}

function writeJsonLines(path: string, rows: StoredDatasetRow[]): void {
    mkdirSync(dirname(path), { recursive: true });
    const content = rows.length > 0
        ? `${rows.map(row => JSON.stringify(row)).join('\n')}\n`
        : '';
    writeFileSync(path, content, 'utf-8');
}

export function mergeModuleMetadata(moduleDir: string, rows: StoredDatasetRow[]): void {
    const metadataPath = resolve(moduleDir, '.metadata.jsonl');
    const merged = new Map<string, StoredDatasetRow>();
    for (const row of readJsonLines(metadataPath)) merged.set(row.sample_key, row);
    for (const row of rows) merged.set(row.sample_key, row);
    writeJsonLines(
        metadataPath,
        [...merged.values()].sort((a, b) => a.file_name.localeCompare(b.file_name))
    );
}

export function finalizeDatasetMetadata(datasetDir: string, splitDirName: string): void {
    const splitDir = resolve(datasetDir, splitDirName);
    if (!existsSync(splitDir)) return;

    const rows: StoredDatasetRow[] = [];
    const modules = readdirSync(splitDir, { withFileTypes: true })
        .filter(entry => entry.isDirectory())
        .map(entry => entry.name)
        .sort();

    for (const moduleName of modules) {
        const moduleRows = readJsonLines(resolve(splitDir, moduleName, '.metadata.jsonl'));
        rows.push(...moduleRows.map(row => ({
            ...row,
            file_name: `${moduleName}/${basename(row.file_name)}`
        })));
    }

    writeJsonLines(resolve(splitDir, 'metadata.jsonl'), rows);
}
