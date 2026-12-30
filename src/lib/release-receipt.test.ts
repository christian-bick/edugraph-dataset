import {lstatSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {bundlePaths, COVERAGE_CATALOG_FILE} from '../types/coverage-catalog.ts';
import {type ContentDigest, digestContent, digestFile, digestIdentity} from './content-identity.ts';
import {ccssPaths} from './coverage-publication.ts';
import type {ReleaseInputs} from './release-inputs.ts';
import {releaseReceipt} from './release-receipt.ts';

vi.mock('node:fs', async original => {
    const fs = await original<typeof import('node:fs')>();
    return {...fs, lstatSync: vi.fn(fs.lstatSync), readdirSync: vi.fn(fs.readdirSync)};
});

const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5d/receipt');
const inputs: ReleaseInputs = {
    revision: 'v1.0.0-01', sourceSha: 'a'.repeat(40), generatedAt: '2026-07-01T01:00:00.000Z',
    pin: '1'.repeat(64), specNames: ['ccss', 'kmk'], reviews: '2'.repeat(64), policy: '3'.repeat(64), drawLock: '4'.repeat(64)
};
const lensFiles = ['label-lenses.json', 'lens-supervision.json'];
const common = [...lensFiles, 'release-manifest.json', 'standards-graph.json', 'standards-graph.schema.json'];
const catalog = {
    schema_version: 1, channel: 'latest', source_ref: inputs.revision, source_sha: inputs.sourceSha,
    generated_at: inputs.generatedAt,
    bundles: inputs.specNames.map(standard => {
        const version = digestContent(standard).sha256;
        return {standard, dimension: 'content', displayName: standard, version, core_input_key: version,
            ...bundlePaths(standard, version)};
    })
};
const metadata = (name = 'numbers/sample.png') => JSON.stringify({file_name: name, labels: ['Addition'], solution: false}) + '\n';
let root: string;
let dataset: string;
let github: string;
let files: Map<string, ContentDigest>;
const receipt = () => releaseReceipt(root, inputs, files);

beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    root = mkdtempSync(resolve(scratch, 'candidate-'));
    dataset = resolve(root, 'out/dataset');
    github = resolve(root, 'temp/github-release');
    mkdirSync(github, {recursive: true});
    files = new Map(lensFiles.map(name => [name, digestContent(name)]));
    for (const split of ['validation', 'train']) {
        mkdirSync(resolve(dataset, split, 'numbers'), {recursive: true});
        for (const [name, content] of [['numbers/sample.png', split], ['metadata.jsonl', metadata()]]) {
            writeFileSync(resolve(dataset, split, name), content);
            files.set(`${split}/${name}`, digestContent(content));
        }
    }
    for (const name of [...common, 'README.md', 'LICENSE', 'coverage-report.md']) writeFileSync(resolve(dataset, name), name);
    for (const name of [...common, ...Object.values(ccssPaths), 'asset-index.json']) writeFileSync(resolve(github, name), name);
    writeFileSync(resolve(github, COVERAGE_CATALOG_FILE), JSON.stringify(catalog));
    for (const {tree, coverage, manifest} of catalog.bundles) {
        for (const name of [tree, coverage, manifest]) writeFileSync(resolve(github, name.replaceAll('/', '-')), name);
    }
});
afterEach(() => rmSync(root, {recursive: true, force: true}));

describe('release payload receipt', () => {
    it('recomputes the same compact proof without the original inventory or checkout paths', () => {
        const first = receipt();
        expect(first).toEqual(releaseReceipt(root, inputs));
        expect(first).toEqual(releaseReceipt(root, inputs, new Map([...files].reverse())));
        expect(JSON.stringify(first)).not.toContain('candidate-');
        expect(first.inputs).toEqual(inputs);
        expect(first.schemaVersion).toBe(2);
        expect(first.dataset.files).toBe(12);
        expect(first.dataset.catalog).toEqual(digestContent('label-lenses.json'));
        expect(first.dataset.supervision).toEqual(digestContent('lens-supervision.json'));
        expect(first.dataset.train.metadata).toEqual(digestContent(metadata()));
        expect(first.dataset.validation.metadata).toEqual(digestContent(metadata()));
        expect(first.dataset.pngs).toEqual({files: 2, bytes: 15, sha256: digestIdentity([
            ['train/numbers/sample.png', 5, digestContent('train').sha256],
            ['validation/numbers/sample.png', 10, digestContent('validation').sha256]
        ])});
        expect(first.dataset.train.pngs.files).toBe(1);
        expect(first.dataset.validation.pngs.files).toBe(1);
        expect(first.github.files).toBe(16);
        const names = Object.keys(first.github.assets);
        expect(names).toEqual([...names].sort());
        expect(names).toHaveLength(16);
        for (const name of names) expect(first.github.assets[name]).toEqual(digestFile(resolve(github, name)));
    });

    it('binds names, not just the ordered bytes, in every image root', () => {
        const original = receipt();
        renameSync(resolve(dataset, 'train/numbers/sample.png'), resolve(dataset, 'train/numbers/other.png'));
        writeFileSync(resolve(dataset, 'train/metadata.jsonl'), metadata('numbers/other.png'));
        expect(receipt).toThrow('differs from expected bytes');
        const changed = releaseReceipt(root, inputs);
        expect(changed.dataset.pngs.sha256).not.toBe(original.dataset.pngs.sha256);
        expect(changed.dataset.validation).toEqual(original.dataset.validation);
        expect(changed.github).toEqual(original.github);
    });

    it.each(['train/numbers/sample.png', 'validation/metadata.jsonl'])('rejects changed audited bytes for %s', path => {
        const trusted = receipt();
        writeFileSync(resolve(dataset, path), path.endsWith('.png') ? 'wrong' : metadata().replace('false', 'true'));
        expect(receipt).toThrow(path);
        expect(releaseReceipt(root, inputs).dataset.sha256).not.toBe(trusted.dataset.sha256);
    });

    it('checks size, hash and exact membership of the independent audited inventory', () => {
        const key = 'train/numbers/sample.png';
        files.get(key)!.bytes++;
        expect(receipt).toThrow(key);
        files.delete(key);
        expect(receipt).toThrow('file set');
        files.set('foreign.png', digestContent('train'));
        expect(receipt).toThrow(key);
    });

    it.each(common)('compares both copies of %s', name => {
        writeFileSync(resolve(github, name), 'other revision');
        expect(receipt).toThrow(name);
    });

    it.each(lensFiles)('checks both copies of %s against the independent audited bytes', name => {
        for (const dir of [github, dataset]) writeFileSync(resolve(dir, name), 'identical but stale');
        expect(receipt).toThrow('differs from expected bytes: ' + name);
    });

    it('detects changed files outside the shared PNG and metadata inventory on a second pass', () => {
        const first = receipt();
        writeFileSync(resolve(dataset, 'LICENSE'), 'changed');
        writeFileSync(resolve(github, 'asset-index.json'), '{}');
        const changed = releaseReceipt(root, inputs);
        expect(changed.dataset.sha256).not.toBe(first.dataset.sha256);
        expect(changed.github.sha256).not.toBe(first.github.sha256);
    });

    it.each(['LICENSE', 'README.md', 'coverage-report.md', 'train/metadata.jsonl', 'validation/numbers/sample.png'])(
        'requires the dataset file %s', name => {
            rmSync(resolve(dataset, name));
            expect(receipt).toThrow(/Missing release file|Empty release directory/);
        });

    it.each([COVERAGE_CATALOG_FILE, 'ccss-coverage.json', 'asset-index.json', catalog.bundles[1].tree.replaceAll('/', '-')])(
        'requires GitHub asset %s', name => {
            rmSync(resolve(github, name));
            expect(receipt).toThrow(name);
        });

    it.each(['out/dataset/train/numbers/extra.png', 'out/dataset/.env', 'temp/github-release/foreign.json'])(
        'rejects unlisted files on both passes: %s', path => {
            writeFileSync(resolve(root, path), 'unexpected');
            expect(receipt).toThrow('Unexpected release file');
            expect(() => releaseReceipt(root, inputs)).toThrow('Unexpected release file');
        });

    it('rejects duplicate or unsafe paths before resolving any PNG', () => {
        writeFileSync(resolve(dataset, 'train/metadata.jsonl'), metadata() + metadata());
        expect(receipt).toThrow('Invalid or duplicate');
        writeFileSync(resolve(dataset, 'train/metadata.jsonl'), metadata('../private.png'));
        expect(receipt).toThrow('Invalid or duplicate');
    });

    it('rejects linked ancestors, payload roots and files before reading their targets', () => {
        // Simulate links even on Windows hosts without symlink privileges.
        const link = {isDirectory: () => false, isFile: () => false, isSymbolicLink: () => true};
        vi.mocked(lstatSync).mockReturnValueOnce(link as ReturnType<typeof lstatSync>);
        expect(receipt).toThrow('ordinary release directories');
        vi.mocked(lstatSync).mockReturnValueOnce(lstatSync(resolve(root, 'out'))).mockReturnValueOnce(link as ReturnType<typeof lstatSync>);
        expect(receipt).toThrow('ordinary release directories');
        vi.mocked(readdirSync).mockReturnValueOnce([{...link, name: Buffer.from('README.md')}] as ReturnType<typeof readdirSync>);
        expect(receipt).toThrow('Unexpected release entry or link');
    });

    it.skipIf(process.platform === 'win32')('does not follow a real link in the upload tree', () => {
        const file = resolve(github, 'label-lenses.json');
        rmSync(file);
        symlinkSync(resolve(dataset, 'label-lenses.json'), file);
        expect(receipt).toThrow('Unexpected release entry or link');
    });
});
