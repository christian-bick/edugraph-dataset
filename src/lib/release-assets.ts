import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import type {ExplorerCoverageManifest} from '../standards-explorer/types.ts';
import {COVERAGE_CATALOG_FILE, parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {assertHierarchy} from '../types/standards.ts';
import {isAssetIndex} from './asset-index-reader.ts';
import {digestFile} from './content-identity.ts';
import {coverageInputKey} from './coverage-identity.ts';
import {ccssPaths, readCoveragePublication, type CoverageBundle} from './coverage-publication.ts';
import {
    DEFAULT_LABEL_LENS_REPOSITORY, LABEL_LENS_FILE, LENS_SUPERVISION_FILE, type LabelLensRelease
} from './label-lens-release.ts';
import {supervisionBinding} from './lens-supervision-release.ts';

const indexName = 'asset-index.json';
const manifestName = 'release-manifest.json';
const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const assetName = (path: string) => path.replaceAll('/', '-');

interface Release {
    revision: string;
    sourceSha: string;
    outputDir: string;
}

/** GitHub Release filenames are flat. Only the validated catalog determines nested destinations. */
function coveragePaths(catalogPath: string) {
    const catalog = parseCoverageCatalog(read(catalogPath), 'latest');
    return [...Object.values(ccssPaths), ...catalog.bundles.flatMap(({tree, coverage, manifest}) =>
        [tree, coverage, manifest]), COVERAGE_CATALOG_FILE];
}

type Snapshot = Omit<CoverageBundle, 'manifest'> & {manifest: ExplorerCoverageManifest};

/** Recheck the published identities without substituting the current main checkout's ontology or specs. */
function verifyRelease({revision, sourceSha}: Release, directory: string, indexPath: string, lensesPath?: string,
    supervision?: {sidecar: string; manifest: string}) {
    const tag = /^v(\d+\.\d+\.\d+)(?:-\d+)?$/.exec(revision);
    if (!tag || !/^[a-f0-9]{40}$/.test(sourceSha)) throw new Error('Expected an immutable release tag and commit SHA.');
    const index = read(indexPath);
    if (!isAssetIndex(index) || index.dataset.revision !== revision
        || index.dataset.repository !== DEFAULT_LABEL_LENS_REPOSITORY) throw new Error('Invalid released asset index.');
    type Legacy = Omit<LabelLensRelease, 'schema_version' | 'supervision'> & {schema_version: 1};
    const lenses: LabelLensRelease | Legacy | undefined = lensesPath ? read(lensesPath) : undefined;
    if (lensesPath && (lenses?.schema_version !== (supervision ? 2 : 1) || lenses.dataset?.revision !== revision
        || lenses.dataset.repository !== index.dataset.repository || lenses.source?.sha !== sourceSha
        || !lenses.catalog?.lenses?.length || !/^[a-f0-9]{64}$/.test(lenses.lens_policy_hash))) {
        throw new Error('Invalid released label-lens catalog.');
    }
    if (supervision) {
        if (!lensesPath || !lenses) throw new Error('Missing released label-lens catalog.');
        const manifest = read(supervision.manifest);
        const binding = supervisionBinding(lensesPath, supervision.sidecar, index);
        if (manifest.release !== revision || manifest.sourceSha !== sourceSha
            || manifest.ontologyVersion !== lenses.ontology?.version || !isDeepStrictEqual(manifest.lensSupervision, binding)) {
            throw new Error('Lens supervision does not match the release manifest.');
        }
    }

    const catalogued = existsSync(resolve(directory, COVERAGE_CATALOG_FILE));
    const bundles: Snapshot[] = catalogued ? readCoveragePublication(directory) : [{
        tree: read(resolve(directory, ccssPaths.tree)),
        coverage: read(resolve(directory, ccssPaths.coverage)),
        manifest: read(resolve(directory, ccssPaths.manifest))
    }];
    for (const {tree, coverage, manifest} of bundles) {
        if (manifest.channel !== 'latest' || manifest.source_ref !== revision || manifest.source_sha !== sourceSha
            || manifest.ontology_version !== 'v' + tag[1] || !manifest.generated_at
            || (lenses && lenses.ontology?.version !== manifest.ontology_version)
            || !tree.tree || !tree.standardsMap || !coverage.coverage || !Array.isArray(coverage.tasks)
            || coverage.metadata?.generated_at !== manifest.generated_at
            || coverage.metadata.ontology_version !== manifest.ontology_version) {
            throw new Error('Release coverage does not match the dataset revision and source.');
        }
        if (!catalogued && (tree.hierarchy || ('inputs' in manifest && manifest.inputs.selection.standard))) {
            throw new Error('Missing coverage catalog for a versioned snapshot.');
        }
        if (tree.hierarchy) assertHierarchy(tree.hierarchy);
        if (!catalogued && manifest.schema_version === 2) continue;
        if (manifest.schema_version !== 4 || !('inputs' in manifest)) throw new Error('Unsupported coverage manifest.');
        const {repository, ontology, standards} = manifest.inputs;
        // Historical CCSS trees were literal copies of the input file. Catalogued trees add the hierarchy.
        if (!catalogued && digestFile(resolve(directory, ccssPaths.tree)).sha256 !== standards.sha256) {
            throw new Error('Legacy CCSS tree does not match the coverage manifest.');
        }
        if (repository.ref !== revision || repository.sha !== sourceSha
            || ontology.package !== 'edugraph-ts' || ontology.version !== manifest.ontology_version
            || (lenses && lenses.ontology.integrity !== ontology.integrity)
            || coverageInputKey({...manifest.inputs, ontology: {...ontology, package: ontology.package}}) !== manifest.core_input_key) {
            throw new Error('Inconsistent coverage manifest inputs.');
        }
    }
}

export function stageReleaseAssets(options: Release & {coverageDir: string; index: string; lenses: string}) {
    const {coverageDir, index, lenses, outputDir} = options;
    const paths = coveragePaths(resolve(coverageDir, COVERAGE_CATALOG_FILE));
    const sidecar = resolve(dirname(lenses), LENS_SUPERVISION_FILE);
    const manifest = resolve(dirname(lenses), manifestName);
    verifyRelease(options, coverageDir, index, lenses, {sidecar, manifest});
    mkdirSync(outputDir, {recursive: true});
    if (readdirSync(outputDir).length) throw new Error('Expected an empty release staging directory.');
    for (const path of paths) copyFileSync(resolve(coverageDir, path), resolve(outputDir, assetName(path)));
    copyFileSync(index, resolve(outputDir, indexName));
    copyFileSync(lenses, resolve(outputDir, LABEL_LENS_FILE));
    copyFileSync(sidecar, resolve(outputDir, LENS_SUPERVISION_FILE));
    copyFileSync(manifest, resolve(outputDir, manifestName));
}

interface GitHubRelease {
    tagName: string;
    assets: {name: string; digest: string}[];
}

/** Use the digests captured when resolving Latest, before downloading from that one tag. */
export function restoreReleaseAssets(options: Release & {inputDir: string; release: string}) {
    const {inputDir, outputDir, revision} = options;
    const {tagName, assets}: GitHubRelease = read(options.release);
    const digests = new Map(assets.map(({name, digest}) => [name, digest]));
    if (tagName !== revision || digests.size !== assets.length) throw new Error('Invalid GitHub release metadata.');
    const verified = (name: string) => {
        const file = resolve(inputDir, name);
        if (!digests.has(name) || !existsSync(file) || digests.get(name) !== 'sha256:' + digestFile(file).sha256) {
            throw new Error('Missing or corrupt release asset: ' + name);
        }
        return file;
    };
    const catalogued = digests.has(COVERAGE_CATALOG_FILE);
    const paths = catalogued ? coveragePaths(verified(COVERAGE_CATALOG_FILE)) : Object.values(ccssPaths);
    const expected = new Set(paths.map(assetName));
    if ([...digests.keys()].some(name => name.startsWith('bundles-') && !expected.has(name))) {
        throw new Error('Unreferenced coverage bundle in release.');
    }
    const index = verified(indexName);
    const lenses = catalogued || digests.has(LABEL_LENS_FILE) ? verified(LABEL_LENS_FILE) : undefined;
    const supervision = digests.has(LENS_SUPERVISION_FILE)
        ? {sidecar: verified(LENS_SUPERVISION_FILE), manifest: verified(manifestName)}
        : undefined;
    const destination = resolve(outputDir, 'coverage/latest');
    const publicIndex = resolve(outputDir, 'dataset', indexName);
    if (existsSync(destination) || existsSync(publicIndex)) throw new Error('Release output already exists.');
    const stage = mkdtempSync(resolve(inputDir, 'unpacked-'));
    try {
        for (const path of paths) {
            const file = resolve(stage, path);
            mkdirSync(dirname(file), {recursive: true});
            copyFileSync(verified(assetName(path)), file);
        }
        verifyRelease(options, stage, index, lenses, supervision);
        mkdirSync(dirname(destination), {recursive: true});
        mkdirSync(dirname(publicIndex), {recursive: true});
        renameSync(stage, destination);
        copyFileSync(index, publicIndex);
    } finally {
        rmSync(stage, {recursive: true, force: true});
    }
}
