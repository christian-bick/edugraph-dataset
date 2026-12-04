import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {checkLint} from '../lib/lint.ts';

const args = parseCliArgs(process.argv.slice(2), {command: 'npm run lint --', values: ['files']});
const files = getCliOption(args, 'files')?.split(',').map(file => file.trim()).filter(Boolean);
if (!await checkLint(process.cwd(), files)) process.exitCode = 1;
