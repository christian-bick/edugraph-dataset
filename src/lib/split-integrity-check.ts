import {currentReportEvidence, evidenceSplitReport} from './evidence-reports.ts';
import {assertEvidencePin, evidenceRoot} from './evidence-store.ts';
import { datasetOutDir, isUnionSpec, resolveDatasetDir } from './dataset-paths.ts';
import { DEFAULT_VAL_RATIO } from './generation.ts';
import { buildSplitIntegrityReport, type SplitIntegrityReport } from './split-report.ts';
import {readDatasetSnapshot, type DatasetSnapshot} from './dataset-store.ts';
import type {MetadataRow} from './dataset-merge.ts';
import type {DatasetManifest} from './dataset-manifest.ts';

/**
 * Audits the train/validation split of a generated dataset: cross-split
 * mathematical-content leakage, within-split task redundancy, realized ratio,
 * persisted matched-tuple realization (including validated associations),
 * and per-view/per-label validation coverage. Analysis lives in
 * `src/lib/split-report.ts`; this module supplies reusable loading and reporting.
 *
 * Returns false on leakage or redundancy — those make validation metrics wrong
 * rather than merely thin. Coverage gaps are reported as warnings, since a view
 * whose content space is too small to split is a legitimate outcome.
 */

type SplitReportOutput = Pick<Console, 'log' | 'error'>;

const MAX_LISTED = 12;

function listCapped(items: string[], render: (item: string) => string, output: SplitReportOutput) {
    for (const item of items.slice(0, MAX_LISTED)) output.log(render(item));
    if (items.length > MAX_LISTED) output.log(`    … and ${items.length - MAX_LISTED} more`);
}

function print(report: SplitIntegrityReport, output: SplitReportOutput) {
    const { allocation } = report;

    output.log(`Rows:        ${report.trainRows} train / ${report.valRows} validation`);
    output.log(`Val share:   ${(report.valShare * 100).toFixed(1)}% of rows (allocator targets ${(report.requestedRatio * 100).toFixed(0)}% of tuples)`);
    output.log(`Tuples:      ${allocation.tuples} ${allocation.denominator}, ${allocation.allocated} allocated to validation, ${allocation.realized} represented in validation`);
    output.log(`Train:       ${allocation.trainRepresented} represented tuples (${allocation.primaryTrainTuples} primary, ${allocation.trainRepresented - allocation.primaryTrainTuples} association-only)`);
    if (allocation.denominator === 'observed') {
        output.log(`ℹ️ No persisted matching plans: tuples absent from both splits cannot be audited.`);
    }

    output.log(`\n--- Training coverage ---`);
    if (allocation.missingTrain.length === 0) {
        output.log(`✅ Every ${allocation.denominator} tuple has training evidence.`);
    } else {
        output.log(`⚠️ ${allocation.missingTrain.length} tuple(s) have no training evidence; ${allocation.missingEverywhere.length} have no evidence in either split.`);
        listCapped(allocation.missingTrain, key => `    ${key}`, output);
    }

    output.log(`\n--- Cross-split leakage ---`);
    if (report.leaks.length === 0) {
        output.log(`✅ No validation content appears in train.`);
    } else {
        output.error(`❌ ${report.leaks.length} validation row(s) show content already present in train:`);
        for (const leak of report.leaks.slice(0, MAX_LISTED)) {
            output.error(`    ${leak.sampleKey}`);
            output.error(`      content ${leak.fingerprint} in [${leak.view}] also in train exercise(s): ${leak.trainExercises.join(', ')}`);
        }
        if (report.leaks.length > MAX_LISTED) output.error(`    … and ${report.leaks.length - MAX_LISTED} more`);
    }

    output.log(`\n--- Within-split redundancy ---`);
    if (report.redundancy.length === 0) {
        output.log(`✅ No configured task is shown by two exercises of the same view.`);
    } else {
        output.error(`❌ ${report.redundancy.length} duplicated configured task(s):`);
        for (const dup of report.redundancy.slice(0, MAX_LISTED)) {
            output.error(`    [${dup.split}] ${dup.view} ${dup.fingerprint}: ${dup.exercises.join(', ')}`);
        }
        if (report.redundancy.length > MAX_LISTED) output.error(`    … and ${report.redundancy.length - MAX_LISTED} more`);
    }

    output.log(`\n--- Allocation realized ---`);
    if (allocation.unrealized.length === 0) {
        output.log(`✅ Every allocated tuple has validation evidence.`);
    } else {
        const share = allocation.allocated > 0 ? (allocation.unrealized.length / allocation.allocated) * 100 : 0;
        output.log(`⚠️ ${allocation.unrealized.length} of ${allocation.allocated} allocated tuples (${share.toFixed(0)}%) have no validation evidence.`);
        output.log(`   Retry exhaustion, deduplication, or a training-only run can explain these gaps;`);
        output.log(`   this report does not infer the cause from missing rows.`);
        listCapped(allocation.unrealized, key => `    ${key}`, output);
    }

    output.log(`\n--- View coverage ---`);
    const uncoveredViews = report.viewCoverage.filter(v => v.valRows === 0);
    if (uncoveredViews.length === 0) {
        output.log(`✅ All ${report.viewCoverage.length} views carry validation samples.`);
    } else {
        output.log(`⚠️ ${uncoveredViews.length} of ${report.viewCoverage.length} views have no validation samples:`);
        listCapped(
            uncoveredViews.map(v => v.view),
            view => {
                const entry = uncoveredViews.find(v => v.view === view)!;
                const cause = entry.allocatedTuples === 0 ? 'no tuple allocated' : `${entry.allocatedTuples} allocated tuple(s) produced nothing`;
                return `    ${view} (${entry.trainRows} train rows, ${cause})`;
            },
            output
        );
    }

    output.log(`\n--- Label coverage ---`);
    const uncoveredLabels = report.labelCoverage.filter(l => l.valRows === 0);
    if (uncoveredLabels.length === 0) {
        output.log(`✅ All ${report.labelCoverage.length} labels carry validation samples.`);
    } else {
        output.log(`⚠️ ${uncoveredLabels.length} of ${report.labelCoverage.length} labels have no validation samples:`);
        listCapped(
            uncoveredLabels.map(l => l.label),
            label => `    ${label} (${uncoveredLabels.find(l => l.label === label)!.trainRows} train rows)`,
            output
        );
    }
}

/** Inspect a generated standard, optionally using the caller's pinned snapshot. */
export function runSplitIntegrityCheck(
    projectRoot: string,
    specName: string | undefined,
    output: SplitReportOutput,
    snapshot?: DatasetSnapshot,
): boolean {
    if (!specName) {
        output.error('❌ Error: The --spec parameter is required.');
        output.error('Usage: npm run report:splits -- --spec=<spec_module>');
        return false;
    }
    if (isUnionSpec(specName)) {
        output.error('❌ Error: the released union contains compact training metadata only.');
        output.error('Split integrity is audited on each source standard before it is merged.');
        return false;
    }

    const datasetFolderName = resolveDatasetDir(specName);
    const outDir = datasetOutDir(projectRoot, datasetFolderName);
    const selectedSnapshot = snapshot ?? readDatasetSnapshot(outDir);

    output.log(`--- Split Integrity Report [${datasetFolderName}] ---\n`);

    const train = selectedSnapshot.rows('train') as unknown as MetadataRow[];
    const val = selectedSnapshot.rows('val') as unknown as MetadataRow[];
    const manifest = selectedSnapshot.buildManifest as DatasetManifest | null;
    const persistedPlans = manifest?.dependency_graph?.matching_index?.generation_plans_by_target;
    const context = persistedPlans ? {plans: Object.values(persistedPlans).flatMap(plans => Object.values(plans))} : undefined;

    if (train.length === 0 && !context?.plans.length) {
        output.error(`❌ No train metadata found in ${outDir}`);
        output.error(`Generate it first: npm run generate:dataset -- --spec=${specName}`);
        return false;
    }
    if (val.length === 0) {
        output.log(`ℹ️ No validation rows present (generated with --training-only?). Auditing training integrity and allocation coverage.`);
    }

    const report = buildSplitIntegrityReport(train, val, DEFAULT_VAL_RATIO, context);
    print(report, output);

    output.log();
    if (report.hasErrors) {
        output.error(`❌ Split integrity FAILED: validation metrics computed on this split would be optimistic.`);
        return false;
    }
    output.log(`✅ Split integrity holds: validation content is disjoint from train and configured tasks are non-redundant.`);
    return true;
}

/** Detailed per-standard allocation diagnostics. Repository checks inspect the whole pool together. */
export async function reportSplitIntegrity(projectRoot: string, spec: string | undefined, output: SplitReportOutput) {
    const current = spec && !isUnionSpec(spec) && await currentReportEvidence(projectRoot);
    if (!current || !spec) return runSplitIntegrityCheck(projectRoot, spec, output);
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
