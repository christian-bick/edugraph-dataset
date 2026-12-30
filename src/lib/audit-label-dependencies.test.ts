import {mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {runLabelDependencyAudit, runLabelDependencyAuditCli} from './audit-label-dependencies.ts';
import {currentReportEvidence} from './evidence-reports.ts';
import {withEvidenceWriter} from './evidence-store.ts';
import {buildLabelDependencyAudit} from './label-dependency-audit.ts';
import {inspectLabelDependencies} from './label-dependency-inspection.ts';

vi.mock('./label-dependency-inspection.ts', () => ({inspectLabelDependencies: vi.fn()}));
vi.mock('./evidence-reports.ts', () => ({currentReportEvidence: vi.fn(async () => ({id: 'pin', manifest: {}}))}));
vi.mock('./evidence-annotations.ts', () => ({
    annotationSnapshots: (_: unknown, generationId: string) => [{snapshot: {generationId}}]
}));
vi.mock('./evidence-store.ts', () => ({
    evidenceRoot: () => 'root',
    withEvidenceWriter: vi.fn((_: string, __: string, write: () => void) => write())
}));

const scratch = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5e/readers');
let outputDir: string;
beforeEach(() => {
    mkdirSync(scratch, {recursive: true});
    outputDir = mkdtempSync(join(scratch, 'audit-'));
});
afterEach(() => {
    vi.resetAllMocks();
    rmSync(outputDir, {recursive: true, force: true});
});

it.each([false, true])('writes the full audit, with enforcement only in strict mode (%s)', async strict => {
    const report = buildLabelDependencyAudit({spec: 'fixture', policyHash: 'policy', ontology: {},
        dataset: {status: 'unavailable', generationId: null}, subjects: [], selectionCoverage: [],
        evaluate: () => {throw new Error('Empty fixture has no subjects');}});
    vi.mocked(inspectLabelDependencies).mockResolvedValue(report);
    const sink = {log: vi.fn(), error: vi.fn()};
    const args = ['--spec=fixture', '--max-selections=42', `--output-dir=${outputDir}`];
    if (strict) args.push('--strict');
    expect(await runLabelDependencyAuditCli(args, sink)).toBe(!strict);
    expect(inspectLabelDependencies).toHaveBeenCalledWith(expect.objectContaining({spec: 'fixture', maxSelections: 42}));
    expect(withEvidenceWriter).toHaveBeenCalledWith('root', 'pin', expect.any(Function));
    const json = JSON.parse(readFileSync(join(outputDir, 'audit.json'), 'utf8'));
    const markdown = readFileSync(join(outputDir, 'audit.md'), 'utf8');
    if (strict) {
        expect(json.strict.failures).toEqual([expect.objectContaining({code: 'dataset'})]);
        expect(markdown).toContain('Strict failures: 1');
    } else {
        expect(json).toEqual(report);
        expect(markdown).toContain('Report only.');
    }
});

it('refuses to inspect annotations when there is no shared pin', async () => {
    vi.mocked(currentReportEvidence).mockRejectedValueOnce(new Error('Missing evidence'));
    await expect(runLabelDependencyAudit({spec: 'fixture', outputDir})).rejects.toThrow('Missing evidence');
    expect(inspectLabelDependencies).not.toHaveBeenCalled();
    expect(withEvidenceWriter).not.toHaveBeenCalled();
});

it('rejects invalid spec names and report paths before collecting subjects', async () => {
    await expect(runLabelDependencyAudit({spec: '../fixture'})).rejects.toThrow('Usage:');
    await expect(runLabelDependencyAudit({spec: 'fixture', outputDir: 'temp'})).rejects.toThrow('subdirectory of temp');
    await expect(runLabelDependencyAudit({spec: 'fixture', outputDir: '.'})).rejects.toThrow('subdirectory of temp');
    expect(inspectLabelDependencies).not.toHaveBeenCalled();
});

it('returns parse errors to the command without assigning a process exit code', async () => {
    const sink = {log: vi.fn(), error: vi.fn()};
    const status = process.exitCode;
    expect(await runLabelDependencyAuditCli(['--unknown'], sink)).toBe(false);
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining('Unknown option'));
    expect(process.exitCode).toBe(status);
});
