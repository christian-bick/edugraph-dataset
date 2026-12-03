import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {runDocsValidation} from './docs-validation.ts';

parseCliArgs(process.argv.slice(2), {command: 'npm run check:docs'});
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const result = await runDocsValidation(projectRoot, console);
// Let vite-node close its server before the process exits.
if (result.errors.length > 0) process.exitCode = 1;
