import {mkdirSync, writeFileSync} from 'node:fs';
import {isAbsolute, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {getCliOption, parseCliArgs} from '../lib/cli.ts';
import type {DatasetSnapshot} from '../lib/dataset-store.ts';
import {formatLabelDependencyAudit} from '../lib/label-dependency-audit.ts';
import {inspectLabelDependencies} from '../lib/label-dependency-inspection.ts';
import {summarizeLabelDependencyCoverage} from '../lib/label-dependency-coverage.ts';

const PROJECT_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

/** Run annotation checks, write reports, and return true when the audit passes. */
export async function runLabelDependencyAudit(options: {
    spec: string | undefined; strict?: boolean; outputDir?: string; maxSelections?: number; snapshot?: DatasetSnapshot;
}, output: Pick<Console, 'log'> = console): Promise<boolean> {
    const {spec, strict, maxSelections, snapshot} = options;
    if (!spec || !/^[a-zA-Z0-9_-]+$/.test(spec)) {
        throw new Error('Usage: npm run audit:label-dependencies -- --spec=<module> [--strict] [--max-selections=4096] [--output-dir=temp/…]');
    }
    const outputDir = resolve(PROJECT_ROOT, options.outputDir ?? `temp/label-dependencies/${spec}`);
    const outputRelative = relative(resolve(PROJECT_ROOT, 'temp'), outputDir);
    if (!outputRelative || outputRelative.startsWith('..') || isAbsolute(outputRelative)) {
        throw new Error('Audit reports must be written to a subdirectory of temp/.');
    }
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
    mkdirSync(outputDir, {recursive: true});
    writeFileSync(resolve(outputDir, 'audit.json'), `${JSON.stringify(json, null, 2)}\n`);
    const markdown = formatLabelDependencyAudit(report);
    writeFileSync(resolve(outputDir, 'audit.md'), (strict ? markdown.replace('Report only.', 'Strict annotation validation.') : markdown) + strictMarkdown);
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

export async function runLabelDependencyAuditCli(): Promise<void> {
    try {
        const args = parseCliArgs(process.argv.slice(2), {
            command: 'npm run audit:label-dependencies --',
            values: ['spec', 'output-dir', 'max-selections'],
            flags: ['strict']
        });
        const limitArg = getCliOption(args, 'max-selections');
        const valid = await runLabelDependencyAudit({
            strict: args.flag('strict'),
            spec: getCliOption(args, 'spec'),
            outputDir: getCliOption(args, 'output-dir'),
            maxSelections: limitArg === undefined ? undefined : Number(limitArg)
        });
        if (!valid) process.exitCode = 1;
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    }
}

function isAuditEntry(): boolean {
    if (import.meta.main !== undefined) return import.meta.main;
    const launcher = process.argv[1];
    if (!launcher) return false;
    const sourcePath = fileURLToPath(import.meta.url);
    if (relative(launcher, sourcePath) === '') return true; // vite-node --script
    if (!/(?:^|[/\\])(?:vite-node|vite-node[/\\]dist[/\\]cli\.mjs)$/i.test(launcher)) return false;

    // Default vite-node execution keeps the runner in argv[1] and forwards the
    // entry's arguments without '--'. Recover the entry before that verified
    // suffix from Node's original command line.
    const {header} = process.report.getReport() as {header: {commandLine: string[]}};
    const original = header.commandLine.filter(argument => argument !== '--');
    const forwarded = process.argv.slice(2);
    const entryIndex = original.length - forwarded.length - 1;
    return entryIndex >= 2 && original.slice(entryIndex + 1).every((argument, index) => argument === forwarded[index])
        && relative(original[entryIndex], sourcePath) === '';
}

// Keep the direct vite-node command working alongside npm and in-process callers.
if (isAuditEntry()) await runLabelDependencyAuditCli();
