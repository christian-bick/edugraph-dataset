import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import type {CheckMessage, CheckOutput} from '../lib/check-subprocess.ts';
import {runDocsValidation} from '../lib/docs-validation.ts';

parseCliArgs(process.argv.slice(2), {command: 'npm run check:docs'});
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const send = (method: keyof CheckOutput) => (...args: unknown[]) => {
    process.send?.({method, args} satisfies CheckMessage);
};
const output: CheckOutput = process.send
    ? {log: send('log'), warn: send('warn'), error: send('error')}
    : console;
const result = await runDocsValidation(projectRoot, output);
// Let vite-node close its server before the process exits.
if (result.errors.length > 0) process.exitCode = 1;
