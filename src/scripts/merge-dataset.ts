import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseCliArgs} from '../lib/cli.ts';
import {mergeSharedEvidence} from '../lib/evidence-release.ts';

try {
    parseCliArgs(process.argv.slice(2), {command: 'npm run merge:dataset'});
    console.log('\n=== Merging Union Dataset ===');
    await mergeSharedEvidence(resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'));
} catch (error) {
    console.error(error);
    process.exitCode = 1;
}
