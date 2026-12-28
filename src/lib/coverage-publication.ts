import {mkdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {
    bundlePaths, COVERAGE_CATALOG_FILE, parseCoverageCatalog,
    type CoverageCatalog, type CoverageBundleRef
} from '../types/coverage-catalog.ts';
import type {StandardKey, StandardsSelection} from '../types/standards.ts';
import type {CoverageData, CoverageManifest, DataView, StandardsTreeData} from '../standards-explorer/types.ts';
import {digestIdentity} from './content-identity.ts';
import {standardsRegistry} from './standards-registry.ts';

export interface CoverageBundle {
    tree: StandardsTreeData;
    coverage: CoverageData;
    manifest: CoverageManifest;
}

export const ccssPaths = {
    tree: 'ccss-tree.json',
    coverage: 'ccss-coverage.json',
    manifest: 'coverage-manifest.json'
};

/** Source availability is independent of generation. Only CCSS is on the release path. */
export function channelSelections(channel: DataView): StandardsSelection[] {
    const keys = Object.keys(standardsRegistry) as StandardKey[];
    return keys.filter(key => channel === 'preview' || key === 'ccss').flatMap(standard => {
        const dimensions = Object.keys(standardsRegistry[standard].dimensions) as StandardsSelection['dimension'][];
        return dimensions.map(dimension => ({standard, dimension}));
    });
}

function reference({manifest}: CoverageBundle): CoverageBundleRef {
    const {standard, dimension} = manifest.inputs.selection;
    if (!standard || !dimension) throw new Error('Missing standard or dimension in coverage inputs.');
    const version = digestIdentity(manifest);
    return {
        standard, dimension, displayName: standardsRegistry[standard].displayName,
        version, core_input_key: manifest.core_input_key, ...bundlePaths(standard, version)
    };
}

function verifyPublication(catalog: CoverageCatalog, bundles: CoverageBundle[]) {
    const expected = channelSelections(catalog.channel);
    if (expected.length !== bundles.length) throw new Error('Incomplete set of coverage bundles.');
    const first = bundles[0].manifest;
    for (const [index, bundle] of bundles.entries()) {
        const {tree, coverage, manifest} = bundle;
        const {standard, dimension} = expected[index];
        const selection = manifest.inputs.selection;
        if (selection.standard !== standard || selection.dimension !== dimension
            || tree.hierarchy?.standard !== standard || tree.hierarchy.dimension !== dimension
            || manifest.channel !== catalog.channel || manifest.source_ref !== catalog.source_ref
            || manifest.source_sha !== catalog.source_sha || manifest.generated_at !== catalog.generated_at
            || manifest.ontology_version !== first.ontology_version
            || selection.known_assets_sha256 !== first.inputs.selection.known_assets_sha256
            || coverage.metadata.generated_at !== manifest.generated_at
            || coverage.metadata.ontology_version !== manifest.ontology_version
            || digestIdentity(catalog.bundles[index]) !== digestIdentity(reference(bundle))) {
            throw new Error(`Inconsistent ${standard}/${dimension} coverage publication.`);
        }
    }
}

function writeFile(directory: string, file: string, data: unknown) {
    const path = resolve(directory, file);
    mkdirSync(dirname(path), {recursive: true});
    const stage = path + '.stage-' + randomUUID();
    try {
        writeFileSync(stage, JSON.stringify(data) + '\n');
        renameSync(stage, path);
    } finally {
        rmSync(stage, {force: true});
    }
}

/** Move the catalog last. A reader holding the preceding catalog keeps its versioned paths. */
export function publishCoverage(directory: string, bundles: CoverageBundle[]) {
    if (!bundles.length) throw new Error('No coverage bundles selected.');
    const {channel, generated_at, source_ref, source_sha} = bundles[0].manifest;
    const catalog = parseCoverageCatalog({
        schema_version: 1, channel, generated_at, source_ref, source_sha, bundles: bundles.map(reference)
    });
    verifyPublication(catalog, bundles);
    const write = (paths: typeof ccssPaths, bundle: CoverageBundle) => {
        writeFile(directory, paths.tree, bundle.tree);
        writeFile(directory, paths.coverage, bundle.coverage);
        writeFile(directory, paths.manifest, bundle.manifest);
    };
    for (const [index, paths] of catalog.bundles.entries()) write(paths, bundles[index]);
    write(ccssPaths, bundles[0]);
    writeFile(directory, COVERAGE_CATALOG_FILE, catalog);
    return catalog;
}

export function readCoveragePublication(directory: string) {
    const read = (file: string) => JSON.parse(readFileSync(resolve(directory, file), 'utf8'));
    const catalog = parseCoverageCatalog(read(COVERAGE_CATALOG_FILE));
    const bundles: CoverageBundle[] = catalog.bundles.map(paths => ({
        tree: read(paths.tree), coverage: read(paths.coverage), manifest: read(paths.manifest)
    }));
    verifyPublication(catalog, bundles);
    for (const key of ['tree', 'coverage', 'manifest'] as const) {
        if (digestIdentity(read(ccssPaths[key])) !== digestIdentity(bundles[0][key])) {
            throw new Error(`CCSS compatibility file ${ccssPaths[key]} disagrees with the catalog.`);
        }
    }
    return bundles;
}
