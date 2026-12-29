import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {releaseInputs, releaseOptions} from '../lib/release-inputs.ts';
import {prepareRelease, verifyRelease} from '../lib/release-preparation.ts';

const projectRoot = resolve(import.meta.dirname, '../..');

function run(name: string, ...args: string[]) {
    console.log('Running', name, ...args);
    execFileSync(process.execPath, [
        'node_modules/vite-node/dist/cli.mjs', '-c', 'vite.node.config.js', 'src/scripts/' + name + '.ts', ...args
    ], {cwd: projectRoot, stdio: 'inherit'});
}

try {
    const {revision, sourceSha, digest} = releaseOptions(process.argv.slice(2));
    const inputs = await releaseInputs(projectRoot, revision, sourceSha);
    if (digest) {
        verifyRelease(projectRoot, inputs, digest);
        console.log('Verified both upload trees for', revision, sourceSha, digest);
    } else {
        console.log('Preparing release', JSON.stringify(inputs));
        const sha256 = await prepareRelease(projectRoot, inputs, run);
        console.log('Release receipt SHA-256', sha256);
    }
} catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
}
