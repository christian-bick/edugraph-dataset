import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {localSnapshotPayload} from '../test/local-explorer.ts';
import {COVERAGE_CATALOG_FILE} from '../types/coverage-catalog.ts';
import {digestFile} from './content-identity.ts';
import {coverageInputKey} from './coverage-identity.ts';
import {ccssPaths, publishCoverage, readCoveragePublication} from './coverage-publication.ts';
import {supervisionBinding} from './lens-supervision-release.ts';
import {restoreReleaseAssets, stageReleaseAssets} from './release-assets.ts';
import * as catalog from './spec-catalog.ts';

// Restoring a historical catalog must succeed without consulting today's evaluator.
vi.mock('./lens-supervision.ts', () => ({}));

const folder = fileURLToPath(new URL('../../temp/lens-supervision/transport/', import.meta.url));
const revision = 'v1.0.0-01';
const sourceSha = 'a'.repeat(40);
const dataset = {repository: 'christian-bick/edugraph-exercises', revision};
const json = (file: string, value: unknown) => writeFileSync(file, JSON.stringify(value));
let dir: string;
beforeEach(() => {
    mkdirSync(folder, {recursive: true});
    dir = mkdtempSync(resolve(folder, 'release-assets-test-'));
});
afterEach(() => {
    vi.restoreAllMocks();
    rmSync(dir, {recursive: true, force: true});
});

async function fixture(joint = true) {
    const coverageDir = resolve(dir, 'coverage');
    const index = resolve(dir, 'index.json');
    const lenses = resolve(dir, 'lenses.json');
    const inputDir = resolve(dir, 'download');
    const release = resolve(dir, 'release.json');
    const outputDir = resolve(dir, 'public');
    const payload = localSnapshotPayload('today');
    const bundles = joint ? payload.bundles : payload.bundles.slice(0, 1);
    vi.spyOn(catalog, 'listUnionSpecs').mockResolvedValue(joint ? ['ccss', 'kmk'] : ['ccss']);
    for (const {tree, manifest} of bundles) {
        manifest.channel = 'latest';
        manifest.source_ref = manifest.inputs.repository.ref = revision;
        manifest.source_sha = manifest.inputs.repository.sha = sourceSha;
        const hierarchy = tree.hierarchy!;
        hierarchy.defaultRoot = 'stage';
        hierarchy.roots = ['stage'];
        hierarchy.nodes.stage = {
            id: 'stage', parent: null, children: [], kind: 'stage', description: 'Stage', notation: '1',
            applicability: {stage: 'stage', edition: 'test'}, scored: false, searchable: false
        };
    }
    const published = await publishCoverage(coverageDir, bundles);
    json(index, {...payload.index, dataset});
    const identity = {dataset, source: {sha: sourceSha}, ontology: {version: 'v1.0.0', integrity: 'test'}};
    const sidecar = resolve(dir, 'lens-supervision.json');
    const manifest = resolve(dir, 'release-manifest.json');
    json(lenses, {
        schema_version: 2, ...identity, supervision: {filename: 'lens-supervision.json', schema_version: 1},
        lens_policy_hash: 'b'.repeat(64), catalog: {lenses: [{id: 'historicalLens'}]}
    });
    json(sidecar, {
        schema_version: 1, ...identity, catalog_sha256: digestFile(lenses).sha256, evidence_sha256: 'c'.repeat(64),
        supervision_policy_hash: 'd'.repeat(64), rows: []
    });
    json(manifest, {
        release: revision, sourceSha, ontologyVersion: identity.ontology.version,
        lensSupervision: supervisionBinding(lenses, sidecar)
    });
    const stage = {revision, sourceSha, coverageDir, index, lenses, outputDir: inputDir};
    const restore = {revision, sourceSha, release, inputDir, outputDir};
    const asset = (name: string) => resolve(inputDir, name);
    const capture = () => json(release, {
        tagName: revision,
        assets: readdirSync(inputDir).map(name => ({name, digest: 'sha256:' + digestFile(asset(name)).sha256}))
    });
    return {stage, restore, published, bundles, asset, capture, sidecar, manifest};
}

describe('GitHub release transport', () => {
    it.each([true, false])('restores immutable paths, compatibility aliases and the exact index (joint=%s)', async joint => {
        const {stage, restore, published, bundles, asset, capture, sidecar, manifest} = await fixture(joint);
        stageReleaseAssets(stage);
        const files = readdirSync(restore.inputDir);
        expect(files).toHaveLength(8 + bundles.length * 3);
        for (const {version} of published.bundles) expect(files).toContain('bundles-' + version + '-coverage-manifest.json');
        expect(readFileSync(asset('label-lenses.json'))).toEqual(readFileSync(stage.lenses));
        expect(readFileSync(asset('lens-supervision.json'))).toEqual(readFileSync(sidecar));
        expect(readFileSync(asset('release-manifest.json'))).toEqual(readFileSync(manifest));
        expect(() => stageReleaseAssets(stage)).toThrow('empty');
        capture();
        vi.restoreAllMocks();
        restoreReleaseAssets(restore);
        const latest = resolve(restore.outputDir, 'coverage/latest');
        expect(readCoveragePublication(latest)).toEqual(bundles);
        expect(readFileSync(resolve(restore.outputDir, 'dataset/asset-index.json'))).toEqual(readFileSync(stage.index));
        expect(readdirSync(resolve(restore.outputDir, 'dataset'))).toEqual(['asset-index.json']);
        expect(() => restoreReleaseAssets(restore)).toThrow('already exists');
    });

    it.each([2, 4])('serves pre-catalog CCSS schema %s without inventing a catalog or requiring historical lenses', async schema => {
        const {stage, restore, bundles: [{manifest, tree}], asset, capture} = await fixture(false);
        stageReleaseAssets(stage);
        for (const name of readdirSync(restore.inputDir)) {
            if (name.startsWith('bundles-') || [COVERAGE_CATALOG_FILE, 'label-lenses.json', 'lens-supervision.json',
                'release-manifest.json'].includes(name)) rmSync(asset(name));
        }
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('Missing coverage catalog');
        json(asset(ccssPaths.tree), {...tree, hierarchy: undefined});
        const inputs = {
            ...manifest.inputs,
            standards: {...manifest.inputs.standards, ...digestFile(asset(ccssPaths.tree))},
            ontology: {...manifest.inputs.ontology, package: 'edugraph-ts' as const},
            selection: {grade: null, exclude_high_school: false, known_assets_sha256: null}
        };
        json(asset(ccssPaths.manifest), schema === 2
            ? {...manifest, schema_version: 2, inputs: undefined, core_input_key: undefined}
            : {...manifest, inputs, core_input_key: coverageInputKey(inputs)});
        if (schema === 4) {
            json(asset(ccssPaths.tree), {tree: {altered: true}, standardsMap: {}});
            capture();
            expect(() => restoreReleaseAssets(restore)).toThrow('Legacy CCSS tree');
            json(asset(ccssPaths.tree), {...tree, hierarchy: undefined});
        }
        capture();
        restoreReleaseAssets(restore);
        expect(readdirSync(resolve(restore.outputDir, 'coverage/latest')).sort()).toEqual(Object.values(ccssPaths).sort());
    });

    it('requires the companion for schema 2 and restores a schema 1 catalog without one', async () => {
        const {stage, restore, asset, capture} = await fixture();
        stageReleaseAssets(stage);
        rmSync(asset('lens-supervision.json'));
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('label-lens catalog');
        const old = JSON.parse(readFileSync(stage.lenses, 'utf8'));
        delete old.supervision;
        json(asset('label-lenses.json'), {...old, schema_version: 1});
        rmSync(asset('release-manifest.json'));
        capture();
        restoreReleaseAssets(restore);
        expect(existsSync(resolve(restore.outputDir, 'dataset/asset-index.json'))).toBe(true);
    });

    it('rejects a changed companion even when GitHub supplies its new digest', async () => {
        const {stage, restore, asset, capture} = await fixture();
        stageReleaseAssets(stage);
        capture();
        const path = asset('lens-supervision.json');
        writeFileSync(path, readFileSync(path, 'utf8') + '\n');
        expect(() => restoreReleaseAssets(restore)).toThrow('Missing or corrupt');
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('release manifest');
        expect(existsSync(restore.outputDir)).toBe(false);
    });

    it('fails closed on absent, corrupt, unsafe or unreferenced assets before writing public files', async () => {
        const {stage, restore, asset, capture, published} = await fixture();
        stageReleaseAssets(stage);
        capture();
        expect(() => restoreReleaseAssets({...restore, revision: 'v1.0.0-02'})).toThrow('GitHub release');
        const catalogPath = asset(COVERAGE_CATALOG_FILE);
        rmSync(catalogPath);
        expect(() => restoreReleaseAssets(restore)).toThrow('Missing or corrupt');
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('Unreferenced');
        json(catalogPath, {...published, bundles: [{...published.bundles[0], tree: '../ccss-tree.json'}]});
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('Invalid or duplicate');
        json(catalogPath, published);
        capture();
        json(asset('bundles-' + published.bundles[1].version + '-kmk-coverage.json'), {});
        expect(() => restoreReleaseAssets(restore)).toThrow('Missing or corrupt');
        expect(existsSync(restore.outputDir)).toBe(false);
    });

    it('rejects mixed revisions, invalid provenance, missing lenses and divergent compatibility files', async () => {
        const {stage, restore, asset, capture} = await fixture();
        expect(() => stageReleaseAssets({...stage, revision: 'main'})).toThrow('immutable');
        expect(() => stageReleaseAssets({...stage, revision: 'v1.0.0-02'})).toThrow('asset index');
        expect(() => stageReleaseAssets({...stage, sourceSha: 'b'.repeat(40)})).toThrow('label-lens');
        stageReleaseAssets(stage);
        json(asset(ccssPaths.coverage), {});
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('compatibility file');
        rmSync(asset('label-lenses.json'));
        capture();
        expect(() => restoreReleaseAssets(restore)).toThrow('Missing or corrupt');
        expect(existsSync(restore.outputDir)).toBe(false);
    });

    it('rejects mismatched source commits, altered core inputs and unsupported schemas at staging', async () => {
        const {stage, bundles} = await fixture();
        const manifest = bundles[1].manifest;
        for (const {manifest} of bundles) manifest.source_sha = 'c'.repeat(40);
        await publishCoverage(stage.coverageDir, bundles);
        expect(() => stageReleaseAssets(stage)).toThrow('dataset revision and source');
        for (const {manifest} of bundles) manifest.source_sha = sourceSha;
        manifest.inputs.repository.content_sha256 = 'f'.repeat(64);
        await publishCoverage(stage.coverageDir, bundles);
        expect(() => stageReleaseAssets(stage)).toThrow('manifest inputs');
        manifest.schema_version = 42;
        await publishCoverage(stage.coverageDir, bundles);
        expect(() => stageReleaseAssets(stage)).toThrow('Unsupported');
        expect(existsSync(stage.outputDir)).toBe(false);
    });
});
