import {lstatSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {COVERAGE_CATALOG_FILE, parseCoverageCatalog} from '../types/coverage-catalog.ts';
import {type ContentDigest, digestContent, digestFile, digestIdentity, radixSortUtf8} from './content-identity.ts';
import {ccssPaths} from './coverage-publication.ts';
import {LABEL_LENS_FILE, LENS_SUPERVISION_FILE} from './label-lens-release.ts';
import type {ReleaseInputs} from './release-inputs.ts';

const common = ['standards-graph.json', 'standards-graph.schema.json', 'release-manifest.json'];
const lensFiles = [LABEL_LENS_FILE, LENS_SUPERVISION_FILE];
const splits = ['train', 'validation'] as const;
type Inventory = ReadonlyMap<string, ContentDigest>;

/** Enumerate regular files before reading even the catalog or metadata. Only the dataset
 * has subdirectories, bounded to split and generator. Never follow links out of staging. */
function releaseTree(projectRoot: string, folder: 'out/dataset' | 'temp/github-release') {
    const root = resolve(projectRoot, folder);
    if (!lstatSync(dirname(root)).isDirectory() || !lstatSync(root).isDirectory()) {
        throw new Error(`Expected ordinary release directories for ${folder}.`);
    }
    const names = new Set<string>();
    function visit(directory: string) {
        const entries = readdirSync(resolve(root, directory), {withFileTypes: true});
        if (!entries.length) throw new Error(`Empty release directory: ${folder}/${directory}`);
        for (const entry of entries) {
            const name = directory ? `${directory}/${entry.name}` : entry.name;
            if (entry.isFile()) names.add(name);
            else if (entry.isDirectory() && folder === 'out/dataset' && /^(train|validation)(\/[\w-]+)?$/.test(name)) visit(name);
            else throw new Error(`Unexpected release entry or link: ${folder}/${name}`);
        }
    }
    visit('');

    const file = (name: string) => {
        if (!names.has(name)) throw new Error(`Missing release file: ${folder}/${name}`);
        return resolve(root, name);
    };
    const parsed = new Map<string, ContentDigest>();
    function read(name: string) {
        const bytes = readFileSync(file(name));
        parsed.set(name, digestContent(bytes));
        return bytes.toString('utf8');
    }
    function inventory(expected: Set<string>) {
        for (const name of names) {
            if (!expected.has(name)) throw new Error(`Unexpected release file: ${folder}/${name}`);
        }
        return new Map(radixSortUtf8([...expected]).map(name => [name, parsed.get(name) ?? digestFile(file(name))]));
    }
    return {read, inventory};
}

function assertDigest(path: string, actual: ContentDigest, expected?: ContentDigest) {
    if (expected?.sha256 !== actual.sha256 || expected.bytes !== actual.bytes) {
        throw new Error(`Release file differs from expected bytes: ${path}`);
    }
}

function datasetFiles(projectRoot: string, audited?: Inventory) {
    const tree = releaseTree(projectRoot, 'out/dataset');
    const paths = new Set<string>(lensFiles);
    for (const split of splits) {
        const metadata = `${split}/metadata.jsonl`;
        paths.add(metadata);
        for (const line of tree.read(metadata).split('\n')) {
            if (!line.trim()) continue;
            const name = JSON.parse(line)?.file_name;
            const path = `${split}/${name}`;
            if (typeof name !== 'string' || !/^[\w-]+\/[\w-]+\.png$/.test(name) || paths.has(path)) {
                throw new Error(`Invalid or duplicate release path in ${metadata}: ${name}`);
            }
            paths.add(path);
        }
    }
    const files = tree.inventory(new Set([...paths, ...common, 'coverage-report.md', 'LICENSE', 'README.md']));
    if (audited) {
        if (audited.size !== paths.size) throw new Error('Release file set differs from the audited selection.');
        for (const path of paths) assertDigest(path, files.get(path)!, audited.get(path));
    }
    return files;
}

function githubFiles(projectRoot: string, dataset: Inventory) {
    const tree = releaseTree(projectRoot, 'temp/github-release');
    const catalog = parseCoverageCatalog(JSON.parse(tree.read(COVERAGE_CATALOG_FILE)), 'latest');
    const expected = new Set([...common, ...lensFiles, COVERAGE_CATALOG_FILE, 'asset-index.json', ...Object.values(ccssPaths)]);
    for (const {tree, coverage, manifest} of catalog.bundles) {
        for (const path of [tree, coverage, manifest]) expected.add(path.replaceAll('/', '-'));
    }
    const files = tree.inventory(expected);
    for (const name of [...common, ...lensFiles]) assertDigest(name, files.get(name)!, dataset.get(name));
    return files;
}

/** Each tree is in UTF-8 path order. Names and byte lengths participate in every root. */
function summary(entries: [string, ContentDigest][]) {
    return {
        files: entries.length,
        bytes: entries.reduce((sum, [, digest]) => sum + digest.bytes, 0),
        sha256: digestIdentity(entries.map(([name, {bytes, sha256}]) => [name, bytes, sha256]))
    };
}

/** The first pass checks the audited selection. Recompute from disk before upload and
 * compare the digest of the complete receipt with the trusted first pass. */
export function releaseReceipt(projectRoot: string, inputs: ReleaseInputs, files?: Inventory) {
    const dataset = datasetFiles(projectRoot, files);
    const github = githubFiles(projectRoot, dataset);
    const pngs = [...dataset].filter(([name]) => name.endsWith('.png'));
    const split = (name: typeof splits[number]) => ({
        metadata: dataset.get(`${name}/metadata.jsonl`)!,
        pngs: summary(pngs.filter(([path]) => path.startsWith(name + '/')))
    });
    const {revision, sourceSha, generatedAt, pin, specNames, reviews, policy, drawLock} = inputs;
    return {
        schemaVersion: 2,
        inputs: {revision, sourceSha, generatedAt, pin, specNames: [...specNames], reviews, policy, drawLock},
        dataset: {...summary([...dataset]), pngs: summary(pngs), train: split('train'), validation: split('validation'),
            catalog: dataset.get(LABEL_LENS_FILE)!, supervision: dataset.get(LENS_SUPERVISION_FILE)!},
        github: {...summary([...github]), assets: Object.fromEntries(github)}
    };
}
