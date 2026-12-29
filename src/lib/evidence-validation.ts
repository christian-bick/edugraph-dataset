import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import type {MetadataRow} from './dataset-metadata.ts';
import {resolveDatasetDir} from './dataset-paths.ts';
import {auditEvidence, currentEvidence} from './evidence-pool.ts';
import {EvidenceQaFinding, type EvidenceQaOptions, evidenceReviewCaches} from './evidence-qa.ts';
import {evidenceSummary, evidenceValidationScope} from './evidence-reports.ts';
import {assertEvidencePin, evidenceRoot, withEvidenceWriter} from './evidence-store.ts';
import {parseSampleKey, SPLIT_DIRS} from './generation.ts';
import {validationFailed, validationReportPath, type ValidationReportScope, vqaReviewReport} from './validation-report.ts';
import type {VqaCacheEntry, VqaCacheManager} from './vqa-cache.ts';

interface ValidationOptions extends ValidationReportScope, Pick<EvidenceQaOptions, 'force' | 'retryFailed' | 'logPrompt' | 'concurrency'> {
    audit: boolean;
    reportOnly: boolean;
}

/** Only an unadopted checkout can delegate to the independent validator. An offline
 * audit always covers the entire pin. A live run can update just the selected owners. */
export async function validateSharedEvidence(projectRoot: string, spec: string, options: ValidationOptions) {
    const current = currentEvidence(projectRoot);
    if (!current) return false;
    const {manifest, id} = current;
    const {generator, view, audit, reportOnly, force, retryFailed, logPrompt, concurrency} = options;
    if (audit && (generator || view)) throw new Error('Strict --audit requires the complete dataset.');
    const {samples, selected} = evidenceValidationScope(manifest, spec, projectRoot, generator, view);
    console.log(evidenceSummary(samples, spec));
    let finding: EvidenceQaFinding | undefined;
    try {
        await auditEvidence(projectRoot, manifest, audit ? {} : {
            live: true, evidenceId: id, selected, force, retryFailed, logPrompt, concurrency
        });
    } catch (error) {
        if (!(error instanceof EvidenceQaFinding)) throw error;
        finding = error;
    }
    const root = evidenceRoot(projectRoot);
    assertEvidencePin(root, id);
    if (!audit) {
        const folder = resolveDatasetDir(spec);
        const path = validationReportPath(projectRoot, folder, options);
        const entries = samples.map(({row, qaKey}) => ({entry: row, validationCacheKey: qaKey}));
        // Reopen the persisted verdicts after validation, including a partially completed run.
        const report = withEvidenceWriter(root, id, () => generateValidationReport(
            folder, entries, path, evidenceReviewCaches(projectRoot).managerFor,
            finding ? [{sampleKey: id, message: finding.message}] : [],
            `out/.shared-evidence/manifests/${id}.json`, spec));
        console.log(`Validation report generated: ${report.path}`);
        if (!finding && validationFailed(report.counts, reportOnly)) throw new Error(`VQA validation failed. See ${report.path}.`);
    }
    if (finding) {
        if (!reportOnly) throw finding;
        console.error(finding.message);
        console.log('--report-only requested; shared VQA findings do not affect the exit code.');
    } else if (audit) {
        console.log(`AUDIT PASSED: all ${manifest.samples.length} physical samples have exact passing cache coverage.`);
    }
    return true;
}

export function generateValidationReport(
    datasetFolderName: string,
    preparedSamples: readonly {entry: MetadataRow; validationCacheKey?: string}[],
    reportPath: string,
    cacheManagerFor: (moduleName: string, owner: string) => VqaCacheManager,
    requestErrors: readonly {sampleKey: string; message: string}[],
    datasetPath = `out/${datasetFolderName}/`,
    replaySpec?: string
): { path: string; counts: { passed: number; failed: number; uncached: number } } {
    mkdirSync(dirname(reportPath), {recursive: true});

    let passedCount = 0;
    let failedCount = 0;
    let uncachedCount = 0;
    const cachedSamples: VqaCacheEntry[] = [];
    const failedItems: Array<{
        entry: MetadataRow;
        evaluation: VqaCacheEntry['evaluation'];
    }> = [];
    type SplitTally = { total: number; passed: number; failed: number; uncached: number };
    const perSplit = new Map<string, SplitTally>();
    const tallyFor = (entry: MetadataRow): SplitTally => {
        const splitDir = SPLIT_DIRS[parseSampleKey(entry.sample_key).split];
        if (!perSplit.has(splitDir)) perSplit.set(splitDir, { total: 0, passed: 0, failed: 0, uncached: 0 });
        return perSplit.get(splitDir)!;
    };

    for (const sample of preparedSamples) {
        const {entry, validationCacheKey} = sample;
        const moduleName = entry.generator;
        const tally = tallyFor(entry);
        tally.total++;

        if (!validationCacheKey) {
            uncachedCount++;
            tally.uncached++;
            continue;
        }

        const cache = cacheManagerFor(moduleName, entry.spec).get(validationCacheKey);
        if (cache) cachedSamples.push({...cache, sample_key: entry.sample_key});

        if (!cache) {
            uncachedCount++;
            tally.uncached++;
        } else if (cache.evaluation.pass) {
            passedCount++;
            tally.passed++;
        } else {
            failedCount++;
            tally.failed++;
            failedItems.push({
                entry,
                evaluation: cache.evaluation
            });
        }
    }

    const total = preparedSamples.length;
    const passedPct = total > 0 ? ((passedCount / total) * 100).toFixed(1) : '0.0';
    const failedPct = total > 0 ? ((failedCount / total) * 100).toFixed(1) : '0.0';
    const uncachedPct = total > 0 ? ((uncachedCount / total) * 100).toFixed(1) : '0.0';

    let md = `# VQA Dataset Validation Report - \`${datasetFolderName}\`

**Generated At:** \`${new Date().toISOString()}\`
**Dataset Path:** \`${datasetPath}\`

## Overview

| Metric | Count | Percentage |
| :--- | :--- | :--- |
| **Total Evaluated Samples** | ${total} | 100% |
| **Passed** | ${passedCount} | ${passedPct}% |
| **Failed** | ${failedCount} | ${failedPct}% |
| **Uncached / Skipped** | ${uncachedCount} | ${uncachedPct}% |

## By Split

| Split | Total | Passed | Failed | Uncached |
| :--- | :--- | :--- | :--- | :--- |
${[...perSplit.entries()]
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([split, t]) => `| \`${split}\` | ${t.total} | ${t.passed} | ${t.failed} | ${t.uncached} |`)
        .join('\n')}

---

${vqaReviewReport(cachedSamples)}

## Request errors

${requestErrors.length === 0 ? 'None.' : requestErrors.map(error => `- \`${error.sampleKey}\`: ${error.message}`).join('\n')}

## Failure TODO List

`;

    if (uncachedCount || requestErrors.length) md += `Review incomplete. ${uncachedCount} uncached, ${requestErrors.length} request error(s).\n\n`;
    if (!failedItems.length && !uncachedCount && !requestErrors.length) {
        md += `🎉 **No failures detected! All evaluated samples passed Visual QA.**\n`;
    } else if (failedItems.length) {
        md += `Below is the list of failed exercise samples requiring visual or logical fixes:\n\n`;
        for (const item of failedItems) {
            const entry = item.entry;
            const evalObj = item.evaluation;
            const modeStr = entry.mode;

            const checks: string[] = [];
            if (evalObj.general_checks) {
                checks.push(`Overlaps: ${evalObj.general_checks.no_overlaps ? 'Pass' : 'FAIL'}`);
                checks.push(`Placeholders: ${evalObj.general_checks.no_placeholders ? 'Pass' : 'FAIL'}`);
                checks.push(`Padding: ${evalObj.general_checks.sane_padding ? 'Pass' : 'FAIL'}`);
                checks.push(`Task identifiable: ${evalObj.general_checks.task_identifiable ? 'Pass' : 'FAIL'}`);
                checks.push(`Mode validity: ${evalObj.general_checks.mode_valid ? 'Pass' : 'FAIL'}`);
                checks.push(`Minimal text: ${evalObj.general_checks.text_minimal ? 'Pass' : 'FAIL'}`);
                checks.push(`Mathematical coherence: ${evalObj.general_checks.math_coherent ? 'Pass' : 'FAIL'}`);
            }
            for (const labelCheck of evalObj.label_checks || []) {
                if (labelCheck.verdict === 'not_defendable') {
                    checks.push(`Label ${labelCheck.label}: NOT DEFENDABLE — ${labelCheck.evidence}`);
                }
            }

            md += `- [ ] **\`${SPLIT_DIRS[parseSampleKey(entry.sample_key).split]}/${entry.file_name}\`**\n`;
            md += `  - **Module / View:** \`${entry.generator}\` : \`${entry.view}\` (${modeStr} mode)\n`;
            md += `  - **Reason:** ${evalObj.reasoning}\n`;
            if (checks.length > 0) {
                md += `  - **Checks:** ${checks.join(' | ')}\n`;
            }
            md += `  - **Sample:** \`${entry.sample_key}\` (target \`${entry.target_id}\`, attempt ${entry.generation_replay?.attempt ?? entry.attempt}, seed ${entry.generation_replay?.seed ?? entry.seed})\n`;
            md += `  - **Retest:** \`npm run test:sample -- --sample="${entry.sample_key}" --spec=${replaySpec ?? entry.spec}\`\n`;
            md += `\n`;
        }
    }

    writeFileSync(reportPath, md, 'utf-8');
    return {
        path: reportPath,
        counts: { passed: passedCount, failed: failedCount, uncached: uncachedCount }
    };
}
