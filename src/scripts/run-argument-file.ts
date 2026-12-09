// Runs a Node module with arguments read from a file, past the Windows command-line limit.
// Plain Node runs this file, so it and its imports use erasable TypeScript only.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {readArgumentFile} from '../lib/argument-file.ts';

if (process.argv.length !== 3) {
    throw new Error('Usage: node src/scripts/run-argument-file.ts <argument-file.json>');
}
const [module, ...args] = readArgumentFile(process.argv[2]);
const modulePath = resolve(module);
// The module parses process.argv exactly as if Node had started it directly.
process.argv = [process.argv[0], modulePath, ...args];
await import(pathToFileURL(modulePath).href);
