import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buildLabelDependencyReview, embedLabelDependencyReview} from '../lib/label-dependency-review.ts';

const args = process.argv.slice(2);
if (args.some(arg => arg !== '--check') || args.length > 1) {
    throw new Error('Usage: vite-node src/scripts/update-label-dependency-review.ts [--check]');
}
const path = fileURLToPath(new URL('../../docs/plan/numeric-resolution-and-label-policy-review.html', import.meta.url));
const current = readFileSync(path, 'utf8');
const data = buildLabelDependencyReview();
const updated = embedLabelDependencyReview(current, data);
if (args.includes('--check')) {
    if (updated !== current) {
        console.error('Dependency review data is stale. Run npm run update:label-dependency-review.');
        process.exitCode = 1;
    } else console.log(`Dependency review matches source (${data.sourceHash}).`);
} else {
    if (updated !== current) writeFileSync(path, updated);
    console.log(`Dependency review data refreshed (${data.sourceHash}).`);
}
