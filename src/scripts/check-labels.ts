import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {runLabelCheck} from '../lib/label-check.ts';

async function main(): Promise<void> {
    parseCliArgs(process.argv.slice(2), {command: 'npm run check:labels'});
    const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
    if ((await runLabelCheck(projectRoot, console)).length > 0) process.exitCode = 1;
}

await main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
