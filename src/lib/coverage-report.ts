import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {basename, dirname, resolve} from 'node:path';
import {radixSortUtf8} from './content-identity.ts';
import {toPublishedMetadataRow} from './dataset-merge.ts';
import {datasetDirForSpec, isUnionSpec, unionOutDir} from './dataset-paths.ts';
import {projectEvidence} from './evidence-manifest.ts';
import {currentReportEvidence} from './evidence-reports.ts';
import {evidenceRoot, withEvidenceWriter} from './evidence-store.ts';

interface CoverageEntry {
    file_name: string;
    labels: string[];
    generator?: string;
    [key: string]: unknown;
}

function readPublishedSplit(datasetDir: string, split: 'train' | 'validation'): CoverageEntry[] {
    const path = resolve(datasetDir, split, 'metadata.jsonl');
    return readFileSync(path, 'utf-8')
        .split('\n')
        .filter(line => line.trim() !== '')
        .map(line => JSON.parse(line) as CoverageEntry);
}

function frequencyTable(title: string, column: string, counts: Map<string, number>, total: number) {
    const lines = [`## ${title}`, `| ${column} | Count | Percentage |`, '| :--- | :--- | :--- |'];
    const names = radixSortUtf8([...counts.keys()]).sort((a, b) => counts.get(b)! - counts.get(a)!);
    for (const name of names) {
        const label = name.replace(/http:\/\/edugraph\.io\/edu[\/#]/g, '').replace(/ \| /g, ', ');
        const count = counts.get(name)!;
        lines.push(`| ${label} | ${count} | ${((count / total) * 100).toFixed(2)}% |`);
    }
    return lines.join('\n') + '\n';
}

/** Count each credited mode once, regardless of how many paths or aliases refer to it. */
export async function writeCoverageReport(projectRoot: string, spec: string) {
    const union = unionOutDir(projectRoot);
    const snapshot = isUnionSpec(spec) ? null : await currentReportEvidence(projectRoot);
    const entries = snapshot
        ? projectEvidence(snapshot.manifest, [spec]).samples.map(({row}) => ({
            ...toPublishedMetadataRow(row), generator: row.generator
        }))
        : [...readPublishedSplit(union, 'train'), ...readPublishedSplit(union, 'validation')];
    if (!entries.length) throw new Error(`No coverage entries for ${spec}.`);
    const modules = new Set<string>();
    const labels = new Map<string, number>();
    const combinations = new Map<string, number>();
    for (const entry of entries) {
        modules.add(entry.generator ?? entry.file_name.split('/')[0]);
        for (const label of entry.labels) labels.set(label, (labels.get(label) ?? 0) + 1);
        const key = radixSortUtf8(entry.labels).join(' | ');
        combinations.set(key, (combinations.get(key) ?? 0) + 1);
    }
    const report = [
        `# Dataset Coverage Report\n\n**Total Generated Items:** ${entries.length}\n`,
        frequencyTable('1. Independent Label Frequency', 'Label', labels, entries.length),
        frequencyTable('2. Label Combination Frequency', 'Combination', combinations, entries.length)
    ].join('\n');
    const reportPath = snapshot
        ? resolve(projectRoot, 'out', 'reports', basename(datasetDirForSpec(spec)), 'coverage-report.md')
        : resolve(union, 'coverage-report.md');
    const publish = () => {
        mkdirSync(dirname(reportPath), {recursive: true});
        writeFileSync(reportPath, report);
    };
    if (snapshot) withEvidenceWriter(evidenceRoot(projectRoot), snapshot.id, publish);
    else publish();
    return {reportPath, modules: radixSortUtf8([...modules]), total: entries.length,
        labels: labels.size, combinations: combinations.size};
}
