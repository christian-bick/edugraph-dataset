import {resolve} from 'node:path';
import {expect, it, vi} from 'vitest';
import {currentReportEvidence, evidenceSplitReport} from './evidence-reports.ts';
import {assertEvidencePin} from './evidence-store.ts';
import {reportSplitIntegrity} from './split-integrity-check.ts';

vi.mock('./evidence-reports.ts', () => ({currentReportEvidence: vi.fn(), evidenceSplitReport: vi.fn()}));
vi.mock('./evidence-store.ts', () => ({evidenceRoot: (root: string) => root, assertEvidencePin: vi.fn()}));

const root = resolve(import.meta.dirname, '../../temp/iqb-consolidation/5e/readers');
const output = () => ({log: vi.fn(), error: vi.fn()});

it.each([
    {spec: undefined, diagnostic: 'The --spec parameter is required'},
    {spec: 'union', diagnostic: 'released union contains compact training metadata'},
])('rejects unusable standard $spec with a diagnostic', async ({spec, diagnostic}) => {
    const sink = output();
    expect(await reportSplitIntegrity(root, spec, sink)).toBe(false);
    expect(sink.error).toHaveBeenCalledWith(expect.stringContaining(diagnostic));
});

it('does not report a split verdict without a current evidence pin', async () => {
    const sink = output();
    vi.mocked(currentReportEvidence).mockRejectedValueOnce(new Error('Missing evidence'));
    await expect(reportSplitIntegrity(root, 'example', sink)).rejects.toThrow('Missing evidence');
    expect(sink.log).not.toHaveBeenCalled();
});

it.each([true, false])('lists every missing shared path and returns the split verdict (errors %s)', async hasErrors => {
    const sink = output();
    vi.mocked(currentReportEvidence).mockResolvedValueOnce({id: 'pin', manifest: {} as never});
    const unrealized = Array.from({length: 14}, (_, i) => 'path-' + i);
    vi.mocked(evidenceSplitReport).mockReturnValueOnce({
        summary: 'shared', unrealized, trainRows: 2, valRows: 0, valShare: 0, matched: 14, trainRepresented: 14,
        allocated: 14, realized: 0, uncoveredLabels: [], uncoveredViews: [], redundancy: [], leaks: [], hasErrors
    });
    expect(await reportSplitIntegrity(root, 'example', sink)).toBe(!hasErrors);
    expect(sink.log).toHaveBeenCalledWith(expect.stringContaining('No validation sample for path-13'));
    expect(assertEvidencePin).toHaveBeenCalledWith(root, 'pin');
});
