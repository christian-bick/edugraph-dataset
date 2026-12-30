import {isUnionSpec} from './dataset-paths.ts';
import {currentReportEvidence, evidenceSplitReport} from './evidence-reports.ts';
import {assertEvidencePin, evidenceRoot} from './evidence-store.ts';

type SplitReportOutput = Pick<Console, 'log' | 'error'>;

/** Detailed per-standard allocation diagnostics. Repository checks inspect the whole pool together. */
export async function reportSplitIntegrity(projectRoot: string, spec: string | undefined, output: SplitReportOutput) {
    if (!spec) {
        output.error('❌ Error: The --spec parameter is required.');
        output.error('Usage: npm run report:splits -- --spec=<spec_module>');
        return false;
    }
    if (isUnionSpec(spec)) {
        output.error('❌ Error: the released union contains compact training metadata only.');
        output.error('Split integrity is audited on each source standard before it is merged.');
        return false;
    }

    const current = await currentReportEvidence(projectRoot);
    const report = evidenceSplitReport(current.manifest, spec);
    assertEvidencePin(evidenceRoot(projectRoot), current.id);
    output.log(report.summary);
    output.log(`Rows: ${report.trainRows} train / ${report.valRows} validation (${(100 * report.valShare).toFixed(1)}% validation)`);
    output.log(`Matched paths: ${report.matched}, ${report.trainRepresented} with training evidence.`);
    output.log(`Validation allocation: ${report.realized} of ${report.allocated} allocated paths represented.`);
    for (const path of report.unrealized) output.log(`    No validation sample for ${path}`);
    output.log(`Views without validation samples (${report.uncoveredViews.length}): ${report.uncoveredViews.join(', ')}`);
    output.log(`Labels without validation samples (${report.uncoveredLabels.length}): ${report.uncoveredLabels.join(', ')}`);
    output.log(`Cross-split leaks: ${report.leaks.length}. Within-split redundant tasks: ${report.redundancy.length}.`);
    if (report.hasErrors) {
        output.error([...report.leaks, ...report.redundancy].slice(0, 12));
        return false;
    }
    return true;
}
