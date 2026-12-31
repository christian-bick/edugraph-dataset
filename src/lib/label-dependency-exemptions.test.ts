import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {labelDependencies} from '../validation/label-dependencies.ts';
import {labelDependencyActivation} from '../validation/label-dependency-activation.ts';
import {compileLabelDependencyGraph, createLabelDependencyEvaluator} from './label-dependencies.ts';
import {assessLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {buildLabelDependencyReview} from './label-dependency-review.ts';

const evaluator = createLabelDependencyEvaluator();
const symbolic = [Area.AlgebraicExpression, Scope.IntegerNumbers, Scope.TwoOperands, Scope.VisualNumbers];

describe('completeness exemptions', () => {
    it.each([Area.Addition, Area.Multiplication, Area.Division])(
        'retains count coverage without requiring a width for symbolic %s operands', operation => {
            const labels = [...symbolic, operation].sort();
            const result = evaluator.evaluate(labels);
            expect(result.context.status).toBe('eligible');
            expect(result.assessments.find(item => item.facet === 'operandCount')?.status).toBe('satisfied');
            expect(result.assessments.some(item => item.facet === 'smallestOperandDigits')).toBe(false);
            expect(result.conflicts).toEqual([]);
            expect(assessLabelDependencyCoverage({generatorId: 'symbolic', viewId: 'interpret', labels}).failures).toEqual([]);
        });

    it('uses the complete resolved Area context even when emitted Areas omit the symbolic claim', () => {
        const result = evaluator.evaluate([Area.Addition, Scope.IntegerNumbers, Scope.TwoOperands], [Area.AlgebraicExpression]);
        expect(result.assessments.some(item => item.facet === 'smallestOperandDigits')).toBe(false);
        expect(result.assessments.find(item => item.facet === 'operandCount')?.status).toBe('satisfied');
    });

    it('keeps justified optional widths without exempting their operand-count dependency', () => {
        const labels = [Area.AlgebraicExpression, Area.Addition, Scope.IntegerNumbers, Scope.SingleDigitLargestOperand];
        const before = [...labels];
        const result = evaluator.evaluate(labels);
        expect(result.assessments.some(item => item.facet === 'smallestOperandDigits')).toBe(false);
        expect(result.assessments.find(item => item.facet === 'operandCount')?.status).toBe('missing');
        expect(result.conflicts).toEqual([]);
        expect(labels).toEqual(before);
    });

    it('still requires widths for numerical expressions and arithmetic laws', () => {
        for (const companion of [Area.ArithmeticExpression, Area.CommutativeLaw]) {
            const result = evaluator.evaluate([Area.Addition, companion, Scope.IntegerNumbers, Scope.TwoOperands]);
            expect(result.assessments.find(item => item.facet === 'smallestOperandDigits')?.status).toBe('missing');
        }
    });

    it('permits optional polarity while retaining explicit frame conflicts', () => {
        const result = evaluator.evaluate([...symbolic, Area.Addition, Scope.NumbersWithoutNegatives,
            Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference]);
        expect(result.conflicts.map(item => item.ruleId).sort())
            .toEqual(['LD-FRAME-CONFLICT-01']);
        expect(result.assessments.some(item => item.facet === 'sign')).toBe(false);
    });

    it('retains the behavior of compiled callers that omit exemptions', () => {
        const compiled = compileLabelDependencyGraph();
        delete (compiled as {exemptions?: unknown}).exemptions;
        const old = createLabelDependencyEvaluator(compiled);
        expect(old.evaluate([...symbolic, Area.Addition]).assessments
            .find(item => item.facet === 'smallestOperandDigits')?.status).toBe('missing');
        expect(old.policyHash).not.toBe(evaluator.policyHash);
        const activation = {...labelDependencyActivation};
        delete (activation as {exemptions?: unknown}).exemptions;
        expect(compileLabelDependencyGraph(labelDependencies, activation).exemptions).toEqual([]);
    });

    it('normalizes exemption ordering and records changed conditions in policy and review identities', () => {
        const original = compileLabelDependencyGraph();
        const reordered = structuredClone(original);
        (reordered.exemptions!.find(rule => rule.id === 'LD-SYMBOLIC-WIDTH-01')!.facets as string[]).push('smallestOperandDigits');
        (reordered.exemptions as unknown[]).reverse();
        expect(createLabelDependencyEvaluator(reordered).policyHash).toBe(evaluator.policyHash);
        const changed = {...labelDependencyActivation, exemptions: labelDependencyActivation.exemptions.map(rule =>
            rule.id === 'LD-SYMBOLIC-WIDTH-01' ? {...rule,
                alternatives: [{inputs: [{source: 'areas' as const, selection: {root: Area.Inequality}}]}]}
                : rule)};
        const changedEvaluator = createLabelDependencyEvaluator(compileLabelDependencyGraph(labelDependencies, changed));
        expect(changedEvaluator.policyHash).not.toBe(evaluator.policyHash);
        const review = buildLabelDependencyReview({activation: changed});
        expect(review.entities.map(entity => entity.iri)).toContain(Area.Inequality);
        expect(review.sourceHash).not.toBe(buildLabelDependencyReview().sourceHash);
    });

    it.each([
        null, [null], [{id: '', alternatives: [], facets: []}],
        [{id: 'test', alternatives: [], facets: ['smallestOperandDigits']}],
        [{id: 'test', alternatives: [null], facets: ['smallestOperandDigits']}],
        [{id: 'test', alternatives: [{inputs: []}], facets: ['smallestOperandDigits']}],
        [{id: 'test', alternatives: [{inputs: [{source: 'areas', selection: {root: Area.AlgebraicExpression}}]}], facets: ['unknown']}],
        [{id: 'LD-NUM-01', alternatives: [{inputs: [{source: 'areas', selection: {root: Area.AlgebraicExpression}}]}], facets: ['smallestOperandDigits']}]
    ].map(exemptions => [exemptions]))('rejects malformed authored exemptions: %j', exemptions => {
        expect(() => createLabelDependencyEvaluator(compileLabelDependencyGraph(labelDependencies, {...labelDependencyActivation, exemptions} as never)))
            .toThrow('Label dependency graph:');
    });
});
