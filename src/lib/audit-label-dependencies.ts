import {mkdirSync, writeFileSync} from 'node:fs';
import {isAbsolute, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from './cli.ts';
import {annotationSnapshots} from './evidence-annotations.ts';
import {currentReportEvidence} from './evidence-reports.ts';
import {evidenceRoot, withEvidenceWriter} from './evidence-store.ts';
import {formatLabelDependencyAudit} from './label-dependency-audit.ts';
import {type AnnotationSnapshot, inspectLabelDependencies} from './label-dependency-inspection.ts';
import {summarizeLabelDependencyCoverage} from './label-dependency-coverage.ts';

const PROJECT_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

/** Run annotation checks, write reports, and return true when the audit passes. */
export async function runLabelDependencyAudit(options: {
    spec: string | undefined; strict?: boolean; outputDir?: string; maxSelections?: number; snapshot?: AnnotationSnapshot;
}, output: Pick<Console, 'log'> = console): Promise<boolean> {
    const {spec, strict, maxSelections} = options;
    if (!spec || !/^[a-zA-Z0-9_-]+$/.test(spec)) {
        throw new Error('Usage: npm run audit:label-dependencies -- --spec=<module> [--strict] [--max-selections=4096] [--output-dir=temp/…]');
    }
    const outputDir = resolve(PROJECT_ROOT, options.outputDir ?? `temp/label-dependencies/${spec}`);
    const outputRelative = relative(resolve(PROJECT_ROOT, 'temp'), outputDir);
    if (!outputRelative || outputRelative.startsWith('..') || isAbsolute(outputRelative)) {
        throw new Error('Audit reports must be written to a subdirectory of temp/.');
    }
    const current = options.snapshot ? null : await currentReportEvidence(PROJECT_ROOT);
    const snapshot = current ? annotationSnapshots(current.manifest, current.id, [spec], false)[0].snapshot : options.snapshot;
    const report = await inspectLabelDependencies({projectRoot: PROJECT_ROOT, spec, maxSelections, snapshot});
    const enforcement = strict ? summarizeLabelDependencyCoverage(report) : undefined;
    const json = enforcement ? {...report, mode: 'strict', strict: enforcement} : report;
    const strictMarkdown = enforcement ? [
        '', '## Strict annotation validation', '',
        `- Coverage policy: \`${enforcement.coverage_hash}\``,
        '- Range presence and pre-draw missing facets remain report-only. All eligible finalized annotations are checked directly.',
        `- Subjects: ${enforcement.counts.samples_checked} samples checked, ${enforcement.counts.selections_checked} selections checked, ${enforcement.counts.outside_policy_scope} outside policy scope, ${enforcement.counts.invalid_context} invalid contexts`,
        `- Strict failures: ${enforcement.counts.failures}`, '',
        ...enforcement.failures.map(failure => `- \`${failure.subject}\` [${failure.code}]: ${failure.message}`), ''
    ].join('\n') : '';
    const serialized = JSON.stringify(json, null, 2);
    const markdown = formatLabelDependencyAudit(report);
    const publish = () => {
        mkdirSync(outputDir, {recursive: true});
        writeFileSync(resolve(outputDir, 'audit.json'), `${serialized}\n`);
        writeFileSync(resolve(outputDir, 'audit.md'), (strict ? markdown.replace('Report only.', 'Strict annotation validation.') : markdown) + strictMarkdown);
    };
    if (snapshot?.shared) withEvidenceWriter(evidenceRoot(PROJECT_ROOT), snapshot.generationId, publish);
    else publish();
    output.log(`=== Label Dependency Audit (${strict ? 'strict annotations' : 'report only'}) ===`);
    output.log(`Spec: ${spec}; selections: ${report.summary.selections}; samples: ${report.summary.samples}`);
    output.log(`Missing annotation facets: ${report.summary.assessments.missing}; conflicts: ${report.summary.conflicts}; incomplete tuples: ${report.summary.incomplete_tuples}`);
    if (enforcement) {
        output.log(`Strict failures: ${enforcement.counts.failures}; eligible stored samples checked: ${enforcement.counts.samples_checked}`);
    }
    output.log(`JSON: ${resolve(outputDir, 'audit.json')}`);
    output.log(`Markdown: ${resolve(outputDir, 'audit.md')}`);
    return !enforcement || enforcement.counts.failures === 0;
}

export async function runLabelDependencyAuditCli(argv: readonly string[], output: Pick<Console, 'log' | 'error'> = console): Promise<boolean> {
    try {
        const args = parseCliArgs(argv, {
            command: 'npm run audit:label-dependencies --',
            values: ['spec', 'output-dir', 'max-selections'],
            flags: ['strict']
        });
        const limitArg = getCliOption(args, 'max-selections');
        return await runLabelDependencyAudit({
            strict: args.flag('strict'),
            spec: getCliOption(args, 'spec'),
            outputDir: getCliOption(args, 'output-dir'),
            maxSelections: limitArg === undefined ? undefined : Number(limitArg)
        }, output);
    } catch (error) {
        output.error(error instanceof Error ? error.message : String(error));
        return false;
    }
}
