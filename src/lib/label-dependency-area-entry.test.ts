import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {assessLabelDependencyCoverage} from './label-dependency-coverage.ts';

const evaluator = createLabelDependencyEvaluator();
const numericFacets = ['numberKind', 'range', 'sign', 'zero'];
const count = (labels: string[], areas: string[] = []) => evaluator.evaluate(labels, areas).assessments
    .find(item => item.ruleId === 'LD-OPERANDS-01');

describe('Area entries for numeric and operand coverage', () => {
    it.each([Area.Addition, Area.Estimation, Area.DigitNotation, Area.RatioAntecedentInterpretation])(
        'requires all four numeric families from %s before any numeric annotation exists', area => {
            const result = evaluator.evaluate([area]);
            expect(result.assessments.filter(item => item.ruleId === 'LD-NUM-01')
                .map(item => [item.facet, item.status])).toEqual(numericFacets.map(facet => [facet, 'missing']));
            expect(result.assessments.some(item => item.ruleId === 'LD-EXTREMA-01')).toBe(false);
        });

    it('checks resolved Areas and does not duplicate obligations from annotation and Area entries', () => {
        const result = evaluator.evaluate([Area.Equation, Scope.IntegerNumbers], [Area.Addition]);
        expect(result.assessments.filter(item => item.ruleId === 'LD-NUM-01')).toHaveLength(4);
        expect(result.assessments.find(item => item.facet === 'numberKind')?.status).toBe('satisfied');
        expect(result.assessments.find(item => item.facet === 'operandCount')?.status).toBe('missing');
    });

    it.each([Area.MeasuringLength, Area.MeasuringVolume, Area.ShapeClassification, Area.SpatialPosition])(
        'does not turn qualitative %s content into an unconditional numeric obligation', area => {
            expect(evaluator.evaluate([area]).assessments.map(item => item.facet))
                .toEqual(area === Area.SpatialPosition ? ['concreteFrame'] : []);
        });

    it.each([Area.Addition, Area.Division, Area.ArithmeticEvaluation, Area.IteratedOperation])(
        'requires operand cardinality for %s without using an existing count or width', area => {
            expect(count([area])).toMatchObject({facet: 'operandCount', status: 'missing'});
        });

    it('requires both the numeric-expression and operand-role Areas for the structural entry', () => {
        expect(count([Area.ArithmeticExpression, Area.Operand])).toMatchObject({status: 'missing'});
        expect(count([Area.ArithmeticExpression], [Area.Operand])).toMatchObject({status: 'missing'});
        expect(count([Area.ArithmeticExpression])).toBeUndefined();
        expect(count([Area.ArithmeticExpression, Area.GroupingSymbol])).toBeUndefined();
        expect(count([Area.AlgebraicExpression, Area.Operand])).toBeUndefined();
        expect(count([Area.PlaceValue])).toBeUndefined();
    });

    it('retains mixed counts and width exemptions while validating optional algebra claims', () => {
        const result = evaluator.evaluate([Area.Addition, Area.AlgebraicExpression, Scope.IntegerNumbers,
            Scope.TwoOperands, Scope.ThreeOperands]);
        expect(result.assessments.find(item => item.facet === 'operandCount'))
            .toMatchObject({status: 'satisfied', labels: [Scope.ThreeOperands, Scope.TwoOperands]});
        expect(result.assessments.some(item => item.ruleId === 'LD-EXTREMA-01')).toBe(false);
        expect(result.assessments.map(item => item.facet)).toEqual(['numberKind', 'operandCount', 'numberRepresentation']);
        expect(result.conflicts).toEqual([]);
        for (const areas of [[Area.Addition, Area.AlgebraicExpression], [Area.EquationSolving]]) {
            const optional = evaluator.evaluate([...areas, Scope.NumbersWithoutZero]);
            expect(optional.conflicts).toEqual([]);
            expect(optional.assessments.some(item => item.facet === 'zero')).toBe(false);
            expect(evaluator.evaluate([...areas, Scope.NumbersWithoutZero, Scope.NumbersWithZero]).conflicts)
                .toEqual([expect.objectContaining({ruleId: 'LD-ZERO-CONFLICT-01', facet: 'zero',
                    labels: [Scope.NumbersWithZero, Scope.NumbersWithoutZero].sort()})]);
        }
    });

    it('keeps source omissions advisory and enforces range and other omissions on finalized annotations', () => {
        const input = {generatorId: 'numeric', viewId: 'calculation', labels: [Area.Addition]};
        expect(assessLabelDependencyCoverage({...input, kind: 'selection'}).failures).toEqual([]);
        const sample = assessLabelDependencyCoverage({...input, kind: 'sample'});
        expect(sample.failures.map(item => item.facet)).toEqual(['numberKind', 'range', 'sign', 'zero', 'operandCount']);
        expect(sample.reportOnlyFacets).toEqual([]);
        expect(sample.checkedFacets.some(facet => facet.startsWith('LD-EXTREMA-01/'))).toBe(false);
    });
});
