import {execFileSync} from 'node:child_process';
import {copyFileSync, lstatSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {type ContentDigest, digestContent, digestFile} from './content-identity.ts';
import {buildCoverageBundles} from './coverage-bundles.ts';
import {publishCoverage} from './coverage-publication.ts';
import {writeCoverageReport} from './coverage-report.ts';
import {assertEvidencePin, evidenceRoot, readEvidenceStore} from './evidence-store.ts';
import {buildLabelLensRelease, DEFAULT_LABEL_LENS_REPOSITORY, LABEL_LENS_FILE} from './label-lens-release.ts';
import {writeReleaseSupervision} from './lens-supervision-release.ts';
import {stageReleaseAssets} from './release-assets.ts';
import {prepareReleaseEvidence} from './release-evidence.ts';
import {releaseInputs, type ReleaseInputs} from './release-inputs.ts';
import {releaseReceipt} from './release-receipt.ts';

const dataset = 'out/dataset';
const github = 'temp/github-release';
const coverage = 'temp/coverage-release';
const index = 'temp/release-assets/asset-index.json';
const receipt = 'temp/release-assets/receipt.json';
const lenses = dataset + '/' + LABEL_LENS_FILE;
const graphFiles = ['standards-graph.json', 'standards-graph.schema.json'];

type RunScript = (name: string, ...args: string[]) => void;

function verifyGraph(projectRoot: string) {
    execFileSync('python', ['-P', '-c', [
        'import json, pathlib',
        'from jsonschema import validate',
        'def load(name): return json.loads(pathlib.Path(name).read_bytes())',
        'validate(load("standards-graph.json"), load("standards-graph.schema.json"))'
    ].join('\n')], {cwd: resolve(projectRoot, dataset), stdio: 'inherit'});
}

async function stageCatalog(projectRoot: string, inputs: ReleaseInputs, run: RunScript) {
    const {revision, sourceSha, generatedAt} = inputs;
    const directory = resolve(projectRoot, github);
    const coverageDir = resolve(projectRoot, coverage);
    const bundles = await buildCoverageBundles({
        projectRoot, root: resolve(projectRoot, 'temp/coverage-core'), rebuildGraph: true, log: console.log,
        channel: 'latest', sourceRef: revision, sourceSha, generatedAt
    });
    await publishCoverage(coverageDir, bundles);
    run('validate-coverage', '--coverage-dir=' + coverage, '--rebuild-graph');
    stageReleaseAssets({
        revision, sourceSha, coverageDir, outputDir: directory,
        index: resolve(projectRoot, index), lenses: resolve(projectRoot, lenses)
    });
    run('generate-standards-graph', '--revision=' + revision, '--with-supervision', '--check');
    verifyGraph(projectRoot);
    for (const name of graphFiles) copyFileSync(resolve(projectRoot, dataset, name), resolve(directory, name));
    // Ship the exact tagged blobs even if Git has converted line endings on the host.
    for (const [source, name] of [['LICENSE', 'LICENSE'], ['HF_README.md', 'README.md']]) {
        const bytes = execFileSync('git', ['show', sourceSha + ':' + source], {cwd: projectRoot});
        writeFileSync(resolve(projectRoot, dataset, name), bytes, {flag: 'wx'});
    }
}

function receiptBytes(projectRoot: string, inputs: ReleaseInputs, files?: ReadonlyMap<string, ContentDigest>) {
    const result = releaseReceipt(projectRoot, inputs, files);
    assertEvidencePin(evidenceRoot(projectRoot), inputs.pin);
    return JSON.stringify(result, null, 2) + '\n';
}

/** The receipt is written last. No step in preparation can upload files or request live QA. */
export async function prepareRelease(projectRoot: string, inputs: ReleaseInputs, run: RunScript) {
    const {revision, sourceSha, specNames} = inputs;
    for (const path of [evidenceRoot(projectRoot), dataset, github, coverage, 'temp/release-assets']) {
        if (lstatSync(resolve(projectRoot, path), {throwIfNoEntry: false})) {
            throw new Error('Release preparation requires a clean checkout. Existing output: ' + path);
        }
    }
    run('generate-dataset-container', '--spec=' + specNames[0], '--from-lock', '--concurrency=8');
    const indexPath = resolve(projectRoot, index);
    const {files, supervision, ...trace} = await prepareReleaseEvidence({
        ...inputs, projectRoot, repository: DEFAULT_LABEL_LENS_REPOSITORY, indexPath
    });
    console.log('Offline release evidence', JSON.stringify(trace));
    const indexHash = digestFile(indexPath).sha256;
    for (const spec of specNames) {
        run('validate-asset-index', '--index=' + index, '--dataset-dir=' + dataset, '--spec=' + spec);
    }
    const identity = ['--revision=' + revision, '--source-sha=' + sourceSha];
    run('generate-label-lenses', '--output=' + lenses, ...identity);
    run('validate-label-lenses', '--catalog=' + lenses, ...identity);
    const catalog = buildLabelLensRelease({projectRoot, revision, sourceSha, repository: DEFAULT_LABEL_LENS_REPOSITORY});
    const lensFiles = writeReleaseSupervision(projectRoot, catalog, inputs.pin, supervision);
    run('generate-standards-graph', '--revision=' + revision, '--with-supervision');
    await writeCoverageReport(projectRoot, 'union');
    await stageCatalog(projectRoot, inputs, run);
    if (digestFile(resolve(projectRoot, github, 'asset-index.json')).sha256 !== indexHash) {
        throw new Error('Staged index differs from the audited release.');
    }
    const current = await releaseInputs(projectRoot, revision, sourceSha);
    if (JSON.stringify(current) !== JSON.stringify(inputs)) throw new Error('Release inputs changed during preparation.');
    const bytes = receiptBytes(projectRoot, inputs, new Map([...files, ...lensFiles]));
    writeFileSync(resolve(projectRoot, receipt), bytes, {flag: 'wx'});
    return digestContent(bytes).sha256;
}

/** Recompute the payload inventory against the digest retained by the caller, outside the upload trees. */
export function verifyRelease(projectRoot: string, inputs: ReleaseInputs, expected: string) {
    const root = evidenceRoot(projectRoot);
    assertEvidencePin(root, inputs.pin);
    readEvidenceStore(root, inputs.pin);
    const saved = readFileSync(resolve(projectRoot, receipt));
    if (digestContent(saved).sha256 !== expected || !saved.equals(Buffer.from(receiptBytes(projectRoot, inputs)))) {
        throw new Error('Release receipt or staged payload changed. Stop before upload.');
    }
}
