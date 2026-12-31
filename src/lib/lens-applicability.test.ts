import {describe, expect, it} from 'vitest';
import {Area, Scope} from 'edugraph-ts/generated';
import {assessLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {finalizeAnnotationLabels} from './final-annotations.ts';

const evaluator = createLabelDependencyEvaluator();
const numeric = [Scope.NumbersSmaller100, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.Base10, Scope.ArabicNumerals];
const pair = [...numeric, Scope.IntegerNumbers, Scope.TwoOperands, Scope.SingleDigitSmallestOperand, Scope.TwoDigitLargestOperand];
const roles = [Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDividend, Scope.SingleDigitDivisor];
const review = (labels: string[], generatorId = 'arithmetic-ops-pairs', viewId = 'operations-boxes',
    kind: 'sample' | 'selection' = 'sample') =>
    assessLabelDependencyCoverage({generatorId, viewId, labels: finalizeAnnotationLabels(labels), kind});

const failures = (labels: string[]) => review(labels).failures.map(x => x.facet).sort();
const mask = (labels: string[]) => {
    const result = review(labels);
    expect(result.failures).toEqual([]);
    return Object.fromEntries(result.decisions.map(item => [item.id, item.state]));
};

describe('domain activation from annotation evidence only', () => {
    it.each([Area.Addition, Area.Subtraction, Area.Multiplication])('supervises empty roles on %s for every producer', operation => {
        const labels = [operation, ...pair];
        const result = review(labels);
        expect(result).toEqual(review(labels, 'brand-new', 'any-view'));
        expect(result.activeLensIds).toHaveLength(14);
        expect(mask(labels)).toMatchObject({dividendType: 'inapplicable', divisorType: 'inapplicable',
            dividendDigits: 'inapplicable', divisorDigits: 'inapplicable'});
        expect(review(labels, 'producer', 'view', 'selection').activeLensIds).toEqual(result.suppliedLensIds);
    });

    it.each([Area.Division, Area.PartitiveDivision, Area.QuotativeDivision, Area.DivisionPartialQuotients,
        Area.DivisionKnownFactDerivation, Area.DivisionStandardAlgorithm])('requires both roles for resolved %s', operation => {
        const labels = [Area.Multiplication, Area.Subtraction, ...pair];
        const check = (extra: string[]) => assessLabelDependencyCoverage({kind: 'sample',
            generatorId: 'any', viewId: 'any', labels: finalizeAnnotationLabels([...labels, ...extra]), resolvedAreas: [operation]});
        expect(check(roles).failures).toEqual([]);
        expect(check([]).failures.map(item => item.facet)).toEqual(['dividendType', 'divisorType']);
        for (const [index, facet] of ['dividendType', 'divisorType', 'dividendDigits', 'divisorDigits'].entries()) {
            expect(check(roles.filter((_, n) => index !== n)).failures.map(item => item.facet)).toEqual([facet]);
        }
        expect(failures([operation, ...pair, ...roles, Scope.ThreeDigitDividend])).toEqual([]);
    });

    it('never substitutes division widths for the two extrema', () => {
        expect(failures([Area.Division, ...numeric, Scope.IntegerNumbers, Scope.TwoOperands, ...roles]))
            .toEqual(['largestOperandDigits', 'smallestOperandDigits']);
    });

    it('permits a justified claim without a trigger and rejects contradictions globally', () => {
        expect(mask([Area.Addition, ...pair, Scope.SingleFrameOfReference]).referenceFrames).toBe('observed');
        expect(failures([Area.Equation, Scope.SingleFrameOfReference, Scope.MultipleFramesOfReference])).toContain('referenceFrames');
        expect(mask([Area.Equation, ...pair]).dividendType).toBe('unobserved');
        expect(mask([Area.Addition, Area.Equation, ...pair]).dividendType).toBe('inapplicable');
        expect(mask([Area.Addition, Area.EquationSolving, ...pair]).dividendType).toBe('unobserved');
        expect(mask([Area.Addition, Area.EquationSolving, ...pair]).numberKind).toBe('observed');
        expect(failures([Area.Addition, ...pair.filter(label => label !== Scope.NumbersWithoutZero), Scope.NumericZero])).toContain('zero');
    });

    it('preserves unknown sides of symbolic quotients without disabling known integer checks', () => {
        const labels = [Area.Division, Area.AlgebraicExpression, Scope.IntegerNumbers, Scope.TwoOperands, Scope.ArabicNumerals, Scope.Base10];
        for (const [i, facet] of ['dividendDigits', 'divisorDigits'].entries()) {
            expect(failures([...labels, roles[i]])).toEqual([facet]);
            const decisions = mask([...labels, roles[i], roles[i + 2]]);
            expect(decisions[facet]).toBe('observed');
            expect(decisions[i ? 'dividendType' : 'divisorType']).toBe('unobserved');
            expect(decisions[i ? 'dividendDigits' : 'divisorDigits']).toBe('unobserved');
            expect(decisions.smallestOperandDigits).toBe('unobserved');
        }
    });

    it.each([Scope.FractionDividend, Scope.DecimalDividend])('exempts only absent digit counts for %s', type => {
        const labels = [Area.Division, Scope.RationalNumbers, ...numeric, type, Scope.TwoOperands, Scope.IntegerDivisor];
        expect(failures(labels)).toEqual(['divisorDigits']);
        expect(mask([...labels, Scope.SingleDigitDivisor])).toMatchObject({dividendDigits: 'unobserved', divisorDigits: 'observed'});
        expect(failures([...labels, Scope.SingleDigitDivisor, Scope.IntegerDividend])).toEqual(['dividendDigits']);
    });

    it('keeps scientific role sets active while waiving automatic type coverage', () => {
        const labels = [Area.Division, Scope.ScientificExponentNotation, Scope.Base10, Scope.RationalNumbers,
            Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, Scope.TwoOperands];
        expect(mask(labels)).toMatchObject({range: 'unobserved', dividendType: 'inapplicable', divisorType: 'inapplicable',
            dividendDigits: 'inapplicable', divisorDigits: 'inapplicable'});
        expect(failures([...labels, Scope.IntegerDividend])).toEqual(['dividendDigits']);
        expect(mask([...labels, Scope.DecimalDividend])).toMatchObject({dividendType: 'observed', dividendDigits: 'unobserved'});
        expect(mask([...labels, Scope.NumbersSmaller10]).range).toBe('observed');
    });

    it.each([Scope.IrrationalNumbers, Scope.ComplexNumbers, Area.ExponentLaws])('ignores an omitted range on %s', indicator => {
        const inputs = [Area.Addition, Scope.TwoOperands, Scope.NumbersWithoutNegatives, Scope.NumbersWithoutZero, indicator];
        if (indicator === Area.ExponentLaws) inputs.push(Scope.RationalNumbers);
        const result = review(inputs);
        expect(result.failures).toEqual([]);
        expect(result.decisions.find(x => x.id === 'range')).toMatchObject({
            state: 'unobserved', ruleIds: ['LD-ADVANCED-RANGE-01']});
        expect(mask([...inputs, Scope.NumbersSmaller100]).range).toBe('observed');
    });
});

describe('reference frame coverage', () => {
    it.each([Area.FractionReferenceComparison, Area.FractionCommonNumeratorComparison,
        Area.FractionCommonDenominatorComparison, Area.SpatialPosition, Area.UnitConversion, Area.UnitScaleRelation,
        Area.PercentageRateApplication, Area.PercentageRateDetermination, Scope.Numberline, Scope.CartesianCoordinateSystem])(
        'requires a concrete frame for %s without preselecting one', trigger => {
            const status = (...extra: string[]) => evaluator.evaluate([Area.Addition, trigger, ...extra])
                .assessments.find(a => a.ruleId === 'LD-FRAME-01')?.status;
            expect(status()).toBe('missing');
            expect(status(Scope.ReferenceFrameComplexity)).toBe('missing');
            expect(status(Scope.SingleFrameOfReference)).toBe('satisfied');
            expect(status(Scope.MultipleFramesOfReference)).toBe('satisfied');
        });


    it('keeps qualitative and comparison exercises active with empty sets', () => {
        const compare = [Area.FractionCommonNumeratorComparison, ...numeric, Scope.ProperFractions, Scope.SingleFrameOfReference];
        expect(mask(compare).operandCount).toBe('inapplicable');
        expect(mask([Area.SpatialPosition, Scope.SingleFrameOfReference]).range).toBe('inapplicable');
    });
});
