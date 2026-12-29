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
import {listUnionSpecs} from './spec-catalog.ts';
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

export function previewSelections(): StandardsSelection[] {
    return (Object.keys(standardsRegistry) as StandardKey[]).flatMap(standard =>
        (Object.keys(standardsRegistry[standard].dimensions) as StandardsSelection['dimension'][])
            .map(dimension => ({standard, dimension})));
}

/** Preview follows the source registry. Releases follow the same ordered modules as the dataset. */
export async function channelSelections(channel: DataView): Promise<StandardsSelection[]> {
    const selections = previewSelections();
    if (channel === 'preview') return selections;
    return (await listUnionSpecs()).flatMap(name => {
        const registered = selections.filter(({standard}) => standardsRegistry[standard].module === name);
        if (!registered.length) throw new Error(`No coverage source for eligible spec module: ${name}.`);
        return registered;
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

function verifySelections(bundles: CoverageBundle[], expected: StandardsSelection[]) {
    if (expected.length !== bundles.length) throw new Error('Incomplete set of coverage bundles.');
    for (const [index, {standard, dimension}] of expected.entries()) {
        const selection = bundles[index].manifest.inputs.selection;
        if (selection.standard !== standard || selection.dimension !== dimension) {
            throw new Error(`Expected ${standard}/${dimension} coverage at position ${index + 1}.`);
        }
    }
}

function verifyPublication(catalog: CoverageCatalog, bundles: CoverageBundle[]) {
    const first = bundles[0].manifest;
    for (const [index, bundle] of bundles.entries()) {
        const {tree, coverage, manifest} = bundle;
        const {standard, dimension} = catalog.bundles[index];
        const selection = manifest.inputs.selection;
        if (catalog.channel === 'latest' && (selection.grade || selection.exclude_high_school || selection.course)) {
            throw new Error(`Release coverage must include all ${standard}/${dimension} source leaves.`);
        }
        if (!Object.hasOwn(standardsRegistry[standard].dimensions, dimension)
            || selection.standard !== standard || selection.dimension !== dimension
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
    const ccss = bundles.find(({manifest: {inputs: {selection}}}) =>
        selection.standard === 'ccss' && selection.dimension === 'content');
    if (!ccss) throw new Error('Missing CCSS Content compatibility bundle.');
    return ccss;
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

/** Local snapshots publish Preview synchronously, with no release module discovery. */
export function publishPreview(directory: string, bundles: CoverageBundle[]) {
    if (bundles.some(({manifest}) => manifest.channel !== 'preview')) throw new Error('Expected Preview coverage.');
    return writePublication(directory, bundles, previewSelections());
}

export async function publishCoverage(directory: string, bundles: CoverageBundle[]) {
    return writePublication(directory, bundles, await channelSelections(bundles[0]?.manifest.channel ?? 'preview'));
}

/** Move the catalog last. A reader holding the preceding catalog keeps its versioned paths. */
function writePublication(directory: string, bundles: CoverageBundle[], expected: StandardsSelection[]) {
    if (!bundles.length) throw new Error('No coverage bundles selected.');
    const {channel, generated_at, source_ref, source_sha} = bundles[0].manifest;
    const catalog = parseCoverageCatalog({
        schema_version: 1, channel, generated_at, source_ref, source_sha, bundles: bundles.map(reference)
    });
    verifySelections(bundles, expected);
    const ccss = verifyPublication(catalog, bundles);
    const write = (paths: typeof ccssPaths, bundle: CoverageBundle) => {
        writeFile(directory, paths.tree, bundle.tree);
        writeFile(directory, paths.coverage, bundle.coverage);
        writeFile(directory, paths.manifest, bundle.manifest);
    };
    for (const [index, paths] of catalog.bundles.entries()) write(paths, bundles[index]);
    write(ccssPaths, ccss);
    writeFile(directory, COVERAGE_CATALOG_FILE, catalog);
    return catalog;
}

/** A pinned release can predate today's union. Only Preview is bound to the local registry order. */
export function readCoveragePublication(directory: string) {
    const read = (file: string) => JSON.parse(readFileSync(resolve(directory, file), 'utf8'));
    const catalog = parseCoverageCatalog(read(COVERAGE_CATALOG_FILE));
    const bundles: CoverageBundle[] = catalog.bundles.map(paths => ({
        tree: read(paths.tree), coverage: read(paths.coverage), manifest: read(paths.manifest)
    }));
    if (catalog.channel === 'preview') verifySelections(bundles, previewSelections());
    const ccss = verifyPublication(catalog, bundles);
    for (const key of ['tree', 'coverage', 'manifest'] as const) {
        if (digestIdentity(read(ccssPaths[key])) !== digestIdentity(ccss[key])) {
            throw new Error(`CCSS compatibility file ${ccssPaths[key]} disagrees with the catalog.`);
        }
    }
    return bundles;
}

/** Local validation also rejects omitted, extra or reordered release modules. */
export async function readCurrentCoveragePublication(directory: string) {
    const bundles = readCoveragePublication(directory);
    if (bundles[0].manifest.channel === 'latest') verifySelections(bundles, await channelSelections('latest'));
    return bundles;
}
