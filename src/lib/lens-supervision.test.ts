import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {releaseReplay} from './release-supervision-fixtures.ts';
import {assessLensSupervision, supervisionPolicyHash} from './lens-supervision.ts';
import {labelLensRegistry} from './label-lenses.ts';

function pair(area: string, division = false) {
    const generator = 'arithmetic-ops-pairs', view = 'operations-boxes';
    return {generator, view, file_name: 'example.png', target_id: 'target', instance: 0, mode: 'question',
        spec: 'ccss', content_fingerprint: 'content', task_fingerprint: 'task',
        ...releaseReplay('target', generator, view, area, 'train'),
        labels: [area, Scope.ArabicNumerals, Scope.Base10, Scope.IntegerNumbers, Scope.NumbersWithoutNegatives,
            Scope.NumbersWithoutZero, Scope.NumbersSmaller20, Scope.TwoOperands, Scope.SingleDigitSmallestOperand,
            Scope.TwoDigitLargestOperand, ...division ? [Scope.IntegerDivisor, Scope.IntegerDividend,
                Scope.TwoDigitDividend, Scope.SingleDigitDivisor] : []].sort().map(label => label.split('/').pop()!)};
}

describe('per-rendering supervision', () => {
    it('records missing range as an advisory without certifying an empty set', () => {
        const row = pair(Area.Addition);
        const result = assessLensSupervision({...row, labels: row.labels.filter(label => label !== 'NumbersSmaller20')});
        expect(result.failures).toEqual([]);
        expect(result.advisories).toEqual(['LD-NUM-01/range']);
        expect(result.activeLensIds).not.toContain('range');
    });
    it('reconstructs the three classifier states with explicit evidence for every lens', () => {
        expect(supervisionPolicyHash).toMatch(/^[a-f0-9]{64}$/);
        const first = assessLensSupervision(pair(Area.Addition));
        expect(first.failures).toEqual([]);
        expect(first.activeLensIds).toEqual(labelLensRegistry.snapshot.lenses.map(lens => lens.id));
        expect(first.decisions.find(x => x.id === 'divisorDigits')).toEqual({
            id: 'divisorDigits', state: 'inapplicable', ruleIds: ['LD-NO-DIVISION-01']
        });
        expect(first.decisions.every(decision => decision.ruleIds.length > 0)).toBe(true);
        const second = assessLensSupervision(pair(Area.Division, true));
        expect(second.failures).toEqual([]);
        expect(second.decisions.find(x => x.id === 'divisorDigits')?.state).toBe('observed');
        const outside = assessLensSupervision(pair(Area.EquationSolving));
        expect(outside.failures).toEqual([]);
        expect(outside.decisions.find(x => x.id === 'divisorDigits')?.state).toBe('unobserved');
        expect(outside.activeLensIds).toContain('largestOperandDigits');
    });

    it('blocks corrupt Area provenance, including lost planned Areas, before assigning negatives', () => {
        const row = pair(Area.Addition);
        const result = assessLensSupervision({...row, resolved_areas: []});
        expect(result.failures.join()).toContain('omit an explicit Area');
        expect(result.activeLensIds).not.toContain('divisorDigits');
        expect(assessLensSupervision({...row, labels: undefined}).failures.length).toBeGreaterThan(0);
    });

    it('preserves labels beyond the policy boundary, never activates from the prediction or companion', () => {
        const row = pair(Area.EquationSolving, true);
        const result = assessLensSupervision({...row, labels: row.labels.map(label => 'http://edugraph.io/edu/' + label)});
        expect(result.failures).toEqual([]);
        expect(result.activeLensIds).toContain('divisorType');
        expect(result.activeLensIds).not.toContain('referenceFrames');
    });
});
