import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import {runSplitIntegrityCheck} from '../lib/split-integrity-check.ts';
import {assertCurrentEvidence, currentEvidence} from '../lib/evidence-pool.ts';
import {evidenceSplitReport} from '../lib/evidence-reports.ts';
import {assertEvidencePin, evidenceRoot} from '../lib/evidence-store.ts';
import {isUnionSpec} from '../lib/dataset-paths.ts';

const args = parseCliArgs(process.argv.slice(2), {
    command: 'npm run report:splits --',
    values: ['spec'],
});
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const spec = getCliOption(args, 'spec');
const current = spec && !isUnionSpec(spec) && currentEvidence(projectRoot);
if (current && spec) {
    await assertCurrentEvidence(projectRoot, current.manifest);
    const report = evidenceSplitReport(current.manifest, spec);
    assertEvidencePin(evidenceRoot(projectRoot), current.id);
    console.log(report.summary);
    console.log(`Rows: ${report.trainRows} train / ${report.valRows} validation (${(100 * report.valShare).toFixed(1)}% validation)`);
    console.log(`Matched paths: ${report.matched}, ${report.trainRepresented} with training evidence.`);
    console.log(`Validation allocation: ${report.realized} of ${report.allocated} allocated paths represented.`);
    for (const path of report.unrealized.slice(0, 12)) console.log(`    No validation sample for ${path}`);
    console.log(`Views without validation samples (${report.uncoveredViews.length}): ${report.uncoveredViews.join(', ')}`);
    console.log(`Labels without validation samples (${report.uncoveredLabels.length}): ${report.uncoveredLabels.join(', ')}`);
    console.log(`Cross-split leaks: ${report.leaks.length}. Within-split redundant tasks: ${report.redundancy.length}.`);
    if (report.hasErrors) {
        console.error([...report.leaks, ...report.redundancy].slice(0, 12));
        process.exitCode = 1;
    }
} else if (!runSplitIntegrityCheck(projectRoot, spec, console)) process.exitCode = 1;
