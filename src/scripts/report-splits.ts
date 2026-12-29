import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {reportSplitIntegrity} from '../lib/split-integrity-check.ts';

const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run report:splits --',
    values: ['spec'],
});
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const spec = getCliOption(args, 'spec');
if (!await reportSplitIntegrity(projectRoot, spec, console)) process.exitCode = 1;
