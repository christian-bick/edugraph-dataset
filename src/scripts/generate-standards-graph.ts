import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {
    buildLabelLensRelease, DEFAULT_LABEL_LENS_REPOSITORY, LABEL_LENS_FILE, LENS_SUPERVISION_FILE
} from '../lib/label-lens-release.ts';
import {supervisionBinding} from '../lib/lens-supervision-release.ts';
import {buildStandardsGraph, standardsGraphFiles} from '../lib/standards-graph.ts';

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
const args = parseCliArgs(process.argv.slice(2), {
    command: 'npx vite-node -c vite.node.config.js src/scripts/generate-standards-graph.ts',
    values: ['revision', 'output-dir'], flags: ['check', 'with-supervision']
});
const revision = args.value('revision');
if (!revision) throw new Error('Missing required --revision=<release-tag>.');
const directory = resolve(projectRoot, args.value('output-dir') ?? 'out/dataset');
// Use the same clean Git checkout and locked ontology checks as the adjacent lens catalog.
const {source, ontology} = buildLabelLensRelease({projectRoot, revision, repository: DEFAULT_LABEL_LENS_REPOSITORY});
const graph = await buildStandardsGraph(projectRoot, {
    release: revision, sourceSha: source.sha, ontologyVersion: ontology.version
});
const binding = args.flag('with-supervision')
    ? supervisionBinding(resolve(directory, LABEL_LENS_FILE), resolve(directory, LENS_SUPERVISION_FILE))
    : undefined;
const files = standardsGraphFiles(graph, binding);
if (!args.flag('check')) mkdirSync(directory, {recursive: true});
for (const [name, bytes] of Object.entries(files)) {
    const path = resolve(directory, name);
    if (args.flag('check')) {
        if (!readFileSync(path).equals(Buffer.from(bytes))) throw new Error(`Stale or modified release file: ${path}`);
    } else {
        writeFileSync(path, bytes);
    }
}
console.log(files['release-manifest.json']);
